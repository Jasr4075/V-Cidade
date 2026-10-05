import { Platform } from 'react-native';
import * as FileSystem from 'expo-file-system';
import { supabase } from '@/services/supabase';
import { Photo } from '@/types';
import { MAX_PHOTO_SIZE, ALLOWED_IMAGE_TYPES } from '@/constants';

const BUCKET_NAME = 'report-photos';

/**
 * Deduz o mime type pela extensão do arquivo.
 *
 * Precisa existir porque `blob.type` não é confiável aqui: o fetch() do React
 * Native não preenche Content-Type em respostas `file://`, então blob.type
 * volta vazio e o upload era rejeitado como "tipo não permitido".
 */
function mimeTypeFromExtension(uri: string): string | null {
  const clean = uri.split('?')[0];
  const ext = clean.slice(clean.lastIndexOf('.') + 1).toLowerCase();

  switch (ext) {
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    case 'png':
      return 'image/png';
    case 'webp':
      return 'image/webp';
    case 'heic':
    case 'heif':
      return 'image/heic';
    default:
      return null;
  }
}

/**
 * Lê a imagem local como Blob, com tamanho e mime type confiáveis.
 *
 * Na web o ImagePicker devolve uma blob:/data: URL e o fetch() normal já traz
 * o Content-Type. No Android/iOS o fetch() de um file:// devolve blob.type
 * vazio, então lemos os bytes direto pelo expo-file-system e montamos o Blob
 * com o tipo resolvido pela extensão.
 */
async function readImageBlob(uri: string): Promise<{ blob: Blob; mimeType: string }> {
  const fallbackType = mimeTypeFromExtension(uri);

  if (Platform.OS === 'web') {
    const response = await fetch(uri);
    const blob = await response.blob();
    const mimeType = blob.type || fallbackType;

    if (!mimeType) {
      throw new Error('Não foi possível identificar o tipo da imagem.');
    }

    // Recria o blob quando o tipo veio da extensão, para que o objeto
    // enviado ao Supabase carregue o Content-Type esperado.
    return {
      blob: blob.type === mimeType ? blob : new Blob([blob], { type: mimeType }),
      mimeType,
    };
  }

  const fileInfo = await FileSystem.getInfoAsync(uri);
  if (!fileInfo.exists) {
    throw new Error('Arquivo não encontrado para upload.');
  }

  const base64 = await FileSystem.readAsStringAsync(uri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const mimeType = fallbackType;

  if (!mimeType) {
    throw new Error('Não foi possível identificar o tipo da imagem.');
  }

  return { blob: new Blob([bytes], { type: mimeType }), mimeType };
}

export async function uploadPhoto(
  uri: string,
  reportId: string,
  updateId: string | null = null
): Promise<Photo> {
  const { blob, mimeType } = await readImageBlob(uri);

  if (blob.size > MAX_PHOTO_SIZE) {
    throw new Error('Arquivo muito grande. Máximo 5MB.');
  }

  if (!ALLOWED_IMAGE_TYPES.includes(mimeType)) {
    throw new Error('Tipo de arquivo não permitido. Use JPEG, PNG ou WebP.');
  }

  const fileExt = mimeType.split('/')[1] || 'jpg';
  const fileName = `${reportId}/${updateId || 'report'}/${Date.now()}.${fileExt}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(fileName, blob, {
      contentType: mimeType,
      upsert: false,
    });

  if (uploadError) throw uploadError;

  const { data, error } = await supabase
    .from('photos')
    .insert({
      report_id: reportId,
      update_id: updateId,
      storage_path: fileName,
      moderation_status: 'PENDING',
    })
    .select()
    .single();

  if (error) throw error;
  return data as Photo;
}

export async function getPhotoUrl(storagePath: string): Promise<string> {
  const { data } = supabase.storage.from(BUCKET_NAME).getPublicUrl(storagePath);
  return data.publicUrl;
}

export async function getPhotosByReportId(reportId: string): Promise<Photo[]> {
  const { data, error } = await supabase
    .from('photos')
    .select('*')
    .eq('report_id', reportId)
    .eq('moderation_status', 'APPROVED')
    .order('created_at', { ascending: true });

  if (error) throw error;
  return (data || []) as Photo[];
}

export async function getPhotosByUpdateId(updateId: string): Promise<Photo[]> {
  const { data, error } = await supabase
    .from('photos')
    .select('*')
    .eq('update_id', updateId)
    .eq('moderation_status', 'APPROVED')
    .order('created_at', { ascending: true });

  if (error) throw error;
  return (data || []) as Photo[];
}

export async function deletePhoto(photoId: string): Promise<void> {
  const { data: photo, error: fetchError } = await supabase
    .from('photos')
    .select('storage_path')
    .eq('id', photoId)
    .single();

  if (fetchError) throw fetchError;

  const { error: storageError } = await supabase.storage
    .from(BUCKET_NAME)
    .remove([(photo as { storage_path: string }).storage_path]);

  if (storageError) throw storageError;

  const { error: dbError } = await supabase
    .from('photos')
    .delete()
    .eq('id', photoId);

  if (dbError) throw dbError;
}
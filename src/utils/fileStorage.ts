import RNFS from 'react-native-fs';

const PHOTOS_DIR = `${RNFS.DocumentDirectoryPath}/cooknote_photos`;

function normalizeFilePath(uri: string): string {
  return uri.startsWith('file://') ? uri.slice(7) : uri;
}

function getExtension(uri: string): string {
  const clean = uri.split('?')[0] ?? '';
  const parts = clean.split('.');
  const last = parts[parts.length - 1]?.toLowerCase();
  if (last === 'png' || last === 'webp' || last === 'jpeg' || last === 'jpg') {
    return last;
  }
  return 'jpg';
}

/**
 * Copie une photo temporaire (caméra ou galerie) vers le dossier persistant
 * DocumentDirectoryPath/cooknote_photos afin qu'elle survive aux redémarrages.
 */
export async function persistPhotoToDocuments(sourceUri: string): Promise<string> {
  if (!sourceUri) {
    return '';
  }

  if (sourceUri.includes('cooknote_photos')) {
    return sourceUri.startsWith('file://') ? sourceUri : `file://${sourceUri}`;
  }

  const dirExists = await RNFS.exists(PHOTOS_DIR);
  if (!dirExists) {
    await RNFS.mkdir(PHOTOS_DIR);
  }

  const ext = getExtension(sourceUri);
  const filename = `photo_${Date.now()}_${Math.floor(Math.random() * 10000)}.${ext}`;
  const destPath = `${PHOTOS_DIR}/${filename}`;
  const srcPath = normalizeFilePath(sourceUri);

  await RNFS.copyFile(srcPath, destPath);
  return `file://${destPath}`;
}

/**
 * Exporte un texte JSON dans le dossier Documents de l'appareil.
 */
export async function exportJsonToDocuments(
  filename: string,
  jsonContent: string,
): Promise<string> {
  const destPath = `${RNFS.DocumentDirectoryPath}/${filename}`;
  await RNFS.writeFile(destPath, jsonContent, 'utf8');
  return destPath;
}

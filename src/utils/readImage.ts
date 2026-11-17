const maxFileSize = 10 * 1024 * 1024
const maxImageDimension = 1200

function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
      } else {
        reject(new Error('Не удалось прочитать изображение.'))
      }
    }
    reader.onerror = () => reject(reader.error ?? new Error('Не удалось прочитать изображение.'))
    reader.readAsDataURL(blob)
  })
}

export async function readImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Выберите файл изображения.')
  }

  if (file.size > maxFileSize) {
    throw new Error('Размер изображения не должен превышать 10 МБ.')
  }

  if (file.type === 'image/gif') {
    return readBlobAsDataUrl(file)
  }

  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new Error('Не удалось открыть выбранное изображение.')
  }

  const scale = Math.min(1, maxImageDimension / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))

  const context = canvas.getContext('2d')
  if (!context) {
    bitmap.close()
    throw new Error('Не удалось обработать изображение.')
  }

  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()

  const compressedImage = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob)
      } else {
        reject(new Error('Не удалось сжать изображение.'))
      }
    }, 'image/jpeg', 0.82)
  })
  const imageToSave = scale === 1 && compressedImage.size >= file.size
    ? file
    : compressedImage

  return readBlobAsDataUrl(imageToSave)
}

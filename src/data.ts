export const assets = import.meta.env.BASE_URL + 'assets/'

export const frames = [
  ['01-full-body', 'Uniform for static noise', 'Full-length view of the oversized hoodie in a parking garage'],
  ['02-raw-fabric', 'Raw fabric / Hard light', 'Acid monogram on washed black fabric'],
  ['03-motion', 'Move like interference', 'Model in the off-white Noise Tee moving past a concrete wall'],
  ['04-portrait', 'No approval needed', 'Close portrait framed by a black hood'],
  ['05-product-focus', 'Drop 001 / Essentials', 'Cargo pocket with a yellow patch'],
  ['06-wear-the-noise', 'Wear the noise', 'Two models wearing the drop under fluorescent lights'],
].map(([file, caption, alt]) => ({src: assets + 'campaign/lookbook-' + file + '.webp', caption, alt}))

export const products = [
  ['001', 'Static Hoodie', 'Washed Black', 'Oversized fit. Heavyweight 460 GSM cotton, chest mark and distressed face print on the back.'],
  ['002', 'Noise Tee', 'Washed Off-White', 'Oversized fit. 280 GSM cotton with an interference graphic and waveform back print.'],
  ['003', 'Signal Cargo', 'Washed Black', 'Wide, baggy fit. 380 GSM cotton twill, utility pockets and a yellow patch.'],
].map(([id, name, color, description]) => ({
  sku: 'DC-' + id, name, color, description,
  src: assets + 'products/dc-' + id + '-' + name.toLowerCase().replace(' ', '-')
}))
export type Product = typeof products[number]

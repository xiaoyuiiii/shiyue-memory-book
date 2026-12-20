import type { PhotoItem } from '../types'

import bookPhoto from '../assets/demo/demo-01-book.jpg'
import shorePhoto from '../assets/demo/demo-02-shore.jpg'
import cafePhoto from '../assets/demo/demo-03-cafe.jpg'
import hillsPhoto from '../assets/demo/demo-04-hills.jpg'
import blossomPhoto from '../assets/demo/demo-05-blossom.jpg'
import harbourPhoto from '../assets/demo/demo-06-boat.jpg'
import streamPhoto from '../assets/demo/demo-07-stream.webp'
import peaksPhoto from '../assets/demo/demo-08-peaks.webp'
import vinylPhoto from '../assets/demo/demo-09-vinyl.webp'
import desertPhoto from '../assets/demo/demo-10-desert.webp'
import bokehPhoto from '../assets/demo/demo-11-bokeh.webp'
import redcupPhoto from '../assets/demo/demo-12-redcup.webp'
import goldenPhoto from '../assets/demo/demo-13-golden.webp'
import railwayPhoto from '../assets/demo/demo-14-railway.webp'
import lakePhoto from '../assets/demo/demo-15-lake.webp'
import coastPhoto from '../assets/demo/demo-16-coast.webp'
import orangePhoto from '../assets/demo/demo-17-orange.webp'
import grassPhoto from '../assets/demo/demo-18-grass.webp'

/*
 * Built-in sample photography, served locally with the app.
 * Source: Lorem Picsum (https://picsum.photos/) → original photographers on Unsplash.
 *   id 24 Alejandro Escamilla  https://unsplash.com/photos/cZhUxIQjILg
 *   id 27 Yoni Kaplan-Nadel    https://unsplash.com/photos/iJnZwLBOB1I
 *   id 42 Luke Chesser         https://unsplash.com/photos/KR2mdHJ5qMg
 *   id 62 Daniel Genser        https://unsplash.com/photos/PzPbh-faPgU
 *   id 25 Alejandro Escamilla  https://unsplash.com/photos/Iuq0EL4EINY
 *   id 50 Tyler Wanlass        https://unsplash.com/photos/L7MpmBGpM94
 *   id 11 Paul Jarvis · id 29 Go Wild · id 33 Alejandro Escamilla · id 35 Shane Colella
 *   id 37 Austin Neill · id 39 Luke Chesser · id 46 Jeffrey Kam · id 56 Sebastian Muller
 *   id 63 Justin Leibow · id 65 / 69 Alexander Shustov · id 71 Jon Eckert
 *   Full source links are listed in README.md.
 * These photos only seed the sample shelf; they are never mixed into a library once you add your own.
 */

export const DEMO_PHOTOS: PhotoItem[] = [
  { id: 'demo-01', name: 'demo-01-book.jpg', caption: '书页之间', createdAt: 1, width: 1500, height: 1000, url: bookPhoto, isDemo: true },
  { id: 'demo-02', name: 'demo-02-shore.jpg', caption: '海边的黄昏', createdAt: 2, width: 1500, height: 1000, url: shorePhoto, isDemo: true },
  { id: 'demo-03', name: 'demo-03-cafe.jpg', caption: '咖啡馆的午后', createdAt: 3, width: 960, height: 1280, url: cafePhoto, isDemo: true },
  { id: 'demo-04', name: 'demo-04-hills.jpg', caption: '山间晨雾', createdAt: 4, width: 1500, height: 1000, url: hillsPhoto, isDemo: true },
  { id: 'demo-05', name: 'demo-05-blossom.jpg', caption: '逆光的枝桠', createdAt: 5, width: 960, height: 1280, url: blossomPhoto, isDemo: true },
  { id: 'demo-06', name: 'demo-06-harbour.jpg', caption: '码头上的歇脚', createdAt: 6, width: 1500, height: 1000, url: harbourPhoto, isDemo: true },
  { id: 'demo-07', name: 'demo-07-stream.webp', caption: '溪谷晨光', createdAt: 7, width: 1200, height: 800, url: streamPhoto, isDemo: true },
  { id: 'demo-08', name: 'demo-08-peaks.webp', caption: '雪线之上', createdAt: 8, width: 1200, height: 800, url: peaksPhoto, isDemo: true },
  { id: 'demo-09', name: 'demo-09-vinyl.webp', caption: '旧唱片', createdAt: 9, width: 1200, height: 800, url: vinylPhoto, isDemo: true },
  { id: 'demo-10', name: 'demo-10-desert.webp', caption: '远方沙丘', createdAt: 10, width: 1200, height: 800, url: desertPhoto, isDemo: true },
  { id: 'demo-11', name: 'demo-11-bokeh.webp', caption: '夜色的光斑', createdAt: 11, width: 1200, height: 800, url: bokehPhoto, isDemo: true },
  { id: 'demo-12', name: 'demo-12-redcup.webp', caption: '清晨第一杯', createdAt: 12, width: 1100, height: 1100, url: redcupPhoto, isDemo: true },
  { id: 'demo-13', name: 'demo-13-golden.webp', caption: '金色时刻', createdAt: 13, width: 1200, height: 800, url: goldenPhoto, isDemo: true },
  { id: 'demo-14', name: 'demo-14-railway.webp', caption: '开往夏天的慢车', createdAt: 14, width: 1200, height: 800, url: railwayPhoto, isDemo: true },
  { id: 'demo-15', name: 'demo-15-lake.webp', caption: '湖畔的椅子', createdAt: 15, width: 1200, height: 800, url: lakePhoto, isDemo: true },
  { id: 'demo-16', name: 'demo-16-coast.webp', caption: '海岸线', createdAt: 16, width: 1200, height: 800, url: coastPhoto, isDemo: true },
  { id: 'demo-17', name: 'demo-17-orange.webp', caption: '橙色花火', createdAt: 17, width: 1200, height: 800, url: orangePhoto, isDemo: true },
  { id: 'demo-18', name: 'demo-18-grass.webp', caption: '风经过草地', createdAt: 18, width: 1200, height: 800, url: grassPhoto, isDemo: true },
]

export const DEMO_BY_ID: Record<string, PhotoItem> = Object.fromEntries(
  DEMO_PHOTOS.map((photo) => [photo.id, photo]),
)

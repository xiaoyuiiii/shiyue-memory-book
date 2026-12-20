import type { PhotoItem } from '../types'

import bookPhoto from '../assets/demo/demo-01-book.jpg'
import shorePhoto from '../assets/demo/demo-02-shore.jpg'
import cafePhoto from '../assets/demo/demo-03-cafe.jpg'
import hillsPhoto from '../assets/demo/demo-04-hills.jpg'
import blossomPhoto from '../assets/demo/demo-05-blossom.jpg'
import harbourPhoto from '../assets/demo/demo-06-boat.jpg'

/*
 * Built-in sample pages. Photos are served locally with the app.
 * Sources (Lorem Picsum → Unsplash):
 *   id 24 Alejandro Escamilla  https://unsplash.com/photos/cZhUxIQjILg
 *   id 27 Yoni Kaplan-Nadel    https://unsplash.com/photos/iJnZwLBOB1I
 *   id 42 Luke Chesser         https://unsplash.com/photos/KR2mdHJ5qMg
 *   id 62 Daniel Genser        https://unsplash.com/photos/PzPbh-faPgU
 *   id 25 Alejandro Escamilla  https://unsplash.com/photos/Iuq0EL4EINY
 *   id 50 Tyler Wanlass        https://unsplash.com/photos/L7MpmBGpM94
 */

export const DEMO_PHOTOS: PhotoItem[] = [
  {
    id: 'demo-01',
    name: 'demo-01-book.jpg',
    caption: '书页之间',
    createdAt: 1,
    width: 1500,
    height: 1000,
    url: bookPhoto,
    isDemo: true,
  },
  {
    id: 'demo-02',
    name: 'demo-02-shore.jpg',
    caption: '海边的黄昏',
    createdAt: 2,
    width: 1500,
    height: 1000,
    url: shorePhoto,
    isDemo: true,
  },
  {
    id: 'demo-03',
    name: 'demo-03-cafe.jpg',
    caption: '咖啡馆的午后',
    createdAt: 3,
    width: 960,
    height: 1280,
    url: cafePhoto,
    isDemo: true,
  },
  {
    id: 'demo-04',
    name: 'demo-04-hills.jpg',
    caption: '山间晨雾',
    createdAt: 4,
    width: 1500,
    height: 1000,
    url: hillsPhoto,
    isDemo: true,
  },
  {
    id: 'demo-05',
    name: 'demo-05-blossom.jpg',
    caption: '逆光的枝桠',
    createdAt: 5,
    width: 960,
    height: 1280,
    url: blossomPhoto,
    isDemo: true,
  },
  {
    id: 'demo-06',
    name: 'demo-06-harbour.jpg',
    caption: '码头上的歇脚',
    createdAt: 6,
    width: 1500,
    height: 1000,
    url: harbourPhoto,
    isDemo: true,
  },
]

/* دبابيس خريطة المناطق 3D — أماكنها بالنسبة المئوية على صورة الخريطة (src/assets/regions-map-*.webp).
   الصورة متولّدة مرة واحدة من خريطة SVG مجسّمة (scripts/gen-regions.mjs) عشان الصفحة تفضل خفيفة.
   x/y = مكان النقطة على سطح الدولة، top = أعلى العمود (مكان الاسم). */
export const mapRatio = { w: 1923, h: 1292 };
export const mapPins: { c: string; name: string; main: boolean; x: number; y: number; top: number }[] = [
 {
  "c": "kw",
  "name": "الكويت",
  "main": false,
  "x": 63.32,
  "y": 25.85,
  "top": 17.71
 },
 {
  "c": "om",
  "name": "عُمان",
  "main": false,
  "x": 93.69,
  "y": 44.15,
  "top": 37.14
 },
 {
  "c": "qa",
  "name": "قطر",
  "main": false,
  "x": 75.3,
  "y": 35.73,
  "top": 30.85
 },
 {
  "c": "sa",
  "name": "المملكة العربية السعودية",
  "main": true,
  "x": 59.46,
  "y": 43.98,
  "top": 30.63
 },
 {
  "c": "ae",
  "name": "الإمارات",
  "main": false,
  "x": 84.18,
  "y": 37.9,
  "top": 26.16
 },
 {
  "c": "eg",
  "name": "مصر",
  "main": false,
  "x": 21.21,
  "y": 44.62,
  "top": 36.33
 }
];

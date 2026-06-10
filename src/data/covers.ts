export interface CoverOption {
  name: string;
  value: string; // css background
}

export const COVER_GROUPS: { name: string; covers: CoverOption[] }[] = [
  {
    name: 'Color & Gradient',
    covers: [
      { name: 'Red', value: 'rgb(196, 85, 76)' },
      { name: 'Orange', value: 'rgb(211, 122, 64)' },
      { name: 'Yellow', value: 'rgb(212, 166, 67)' },
      { name: 'Green', value: 'rgb(106, 155, 118)' },
      { name: 'Blue', value: 'rgb(91, 138, 179)' },
      { name: 'Purple', value: 'rgb(144, 117, 178)' },
      { name: 'Pink', value: 'rgb(196, 117, 156)' },
      { name: 'Brown', value: 'rgb(148, 110, 88)' },
      { name: 'Gray', value: 'rgb(124, 124, 121)' },
      { name: 'Gradient sunset', value: 'linear-gradient(135deg, rgb(245, 188, 132) 0%, rgb(217, 116, 113) 100%)' },
      { name: 'Gradient dawn', value: 'linear-gradient(135deg, rgb(247, 215, 192) 0%, rgb(216, 167, 177) 50%, rgb(152, 143, 187) 100%)' },
      { name: 'Gradient sky', value: 'linear-gradient(135deg, rgb(133, 168, 209) 0%, rgb(99, 130, 176) 100%)' },
      { name: 'Gradient mint', value: 'linear-gradient(135deg, rgb(168, 212, 188) 0%, rgb(110, 169, 152) 100%)' },
      { name: 'Gradient lavender', value: 'linear-gradient(135deg, rgb(206, 187, 224) 0%, rgb(151, 125, 187) 100%)' },
      { name: 'Gradient gold', value: 'linear-gradient(135deg, rgb(232, 211, 168) 0%, rgb(196, 159, 100) 100%)' },
      { name: 'Gradient rose', value: 'linear-gradient(135deg, rgb(238, 196, 200) 0%, rgb(196, 121, 137) 100%)' },
    ],
  },
  {
    name: 'Patterns',
    covers: [
      {
        name: 'Dots',
        value: 'radial-gradient(circle, rgba(120,120,120,0.35) 1.5px, transparent 1.5px) 0 0 / 18px 18px, rgb(238, 236, 230)',
      },
      {
        name: 'Dots dark',
        value: 'radial-gradient(circle, rgba(255,255,255,0.18) 1.5px, transparent 1.5px) 0 0 / 18px 18px, rgb(43, 43, 43)',
      },
      {
        name: 'Stripes',
        value: 'repeating-linear-gradient(45deg, rgba(120,120,120,0.12) 0 12px, transparent 12px 24px), rgb(238, 236, 230)',
      },
      {
        name: 'Grid',
        value: 'linear-gradient(rgba(120,120,120,0.18) 1px, transparent 1px) 0 0 / 24px 24px, linear-gradient(90deg, rgba(120,120,120,0.18) 1px, transparent 1px) 0 0 / 24px 24px, rgb(245, 243, 238)',
      },
      {
        name: 'Aurora',
        value: 'linear-gradient(120deg, rgb(38, 60, 92) 0%, rgb(56, 102, 110) 40%, rgb(112, 156, 128) 75%, rgb(196, 180, 132) 100%)',
      },
      {
        name: 'Night',
        value: 'linear-gradient(135deg, rgb(24, 28, 44) 0%, rgb(48, 42, 78) 55%, rgb(94, 60, 92) 100%)',
      },
      {
        name: 'Sand',
        value: 'linear-gradient(135deg, rgb(238, 226, 204) 0%, rgb(214, 192, 158) 100%)',
      },
      {
        name: 'Sea',
        value: 'linear-gradient(180deg, rgb(151, 199, 212) 0%, rgb(64, 116, 142) 100%)',
      },
    ],
  },
];

export const randomCover = () => {
  const all = COVER_GROUPS.flatMap((g) => g.covers);
  return all[Math.floor(Math.random() * all.length)].value;
};

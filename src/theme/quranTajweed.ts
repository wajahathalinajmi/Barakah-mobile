export const defaultAyahMarkerColor = '#9AAB72';

export function darkTajweedColor(lightColor: string) {
  const colors: Record<string, string> = { '#537FFF': '#78B8FF', '#4050FF': '#94A0FF', '#000EBC': '#8995FF', '#2144C1': '#91A8FF', '#DD0008': '#FF8176', '#D500B7': '#EE82DC', '#9400A8': '#D798E5', '#58B800': '#8DDB52', '#26BFFD': '#72D8FF', '#169777': '#70D3A3', '#169200': '#82D66D', '#929292': '#B7C0B8', '#A1A1A1': '#B7C0B8', '#AAAAAA': '#B7C0B8', '#EE741E': '#F2BC63', '#FF7E1E': '#F2BC63', '#9AAB72': '#C2CF8E' };
  return colors[lightColor.toUpperCase()] ?? '#D8E3D8';
}

export const TAJWEED_KEY: [string, string][] = [
  ['#AAAAAA', 'Hamzat ul Wasl'], ['#AAAAAA', 'Silent'], ['#AAAAAA', 'Lam Shamsiyyah'],
  ['#537FFF', 'Normal prolongation'], ['#4050FF', 'Permissible prolongation'], ['#000EBC', 'Necessary prolongation'],
  ['#DD0008', 'Qalqalah'], ['#2144C1', 'Obligatory prolongation'], ['#D500B7', 'Ikhafa Shafawi'],
  ['#9400A8', 'Ikhafa'], ['#58B800', 'Idgham Shafawi'], ['#26BFFD', 'Iqlab'],
  ['#169777', 'Idgham with Ghunnah'], ['#169200', 'Idgham without Ghunnah'], ['#A1A1A1', 'Idgham Mutajanisayn'],
  ['#A1A1A1', 'Idgham Mutaqaribayn'], ['#FF7E1E', 'Ghunnah'],
];

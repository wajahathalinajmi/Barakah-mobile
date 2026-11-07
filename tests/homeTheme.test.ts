import { homeTheme } from '../src/features/home/homeTheme';
function luminance(hex:string){const c=hex.slice(1).match(/../g)!.map(v=>{const x=parseInt(v,16)/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;});return c[0]*.2126+c[1]*.7152+c[2]*.0722;}
function contrast(a:string,b:string){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
it.each([false,true])('keeps the softened Home text and icons readable, dark=%s',dark=>{const c=homeTheme(dark);for(const surface of [c.background,c.panel]){expect(contrast(c.text,surface)).toBeGreaterThanOrEqual(4.5);expect(contrast(c.muted,surface)).toBeGreaterThanOrEqual(4.5);expect(contrast(c.icon,surface)).toBeGreaterThanOrEqual(3);}expect(contrast('#E4EBDF',c.forest)).toBeGreaterThanOrEqual(4.5);});

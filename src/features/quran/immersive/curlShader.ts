/** Inverse mapped cylinder. All candidate samples are checked against the original sheet. */
export const curlShader = `
uniform shader front;
uniform shader nextPage;
uniform float2 size;
uniform float progress;
uniform float touchY;
uniform float direction;
uniform float radiusStart;
uniform float radiusEnd;
uniform float cornerTilt;
uniform float angleOverride;
uniform float useAngleOverride;
uniform float backsideOpacity;
uniform float shadowStrength;
uniform float edgeFeather;
uniform float4 paper;
const float PI = 3.141592653589793;
float2 physical(float2 p) { return float2(direction > 0.0 ? p.x : size.x-p.x, p.y); }
float coverage(float2 p) {
  float edge=min(min(p.x,size.x-p.x),min(p.y,size.y-p.y));
  return smoothstep(-edgeFeather,edgeFeather,edge);
}
half4 backColor(float2 p, float shade) {
  half4 ink=front.eval(physical(p));
  return half4(mix(paper.rgb,ink.rgb,backsideOpacity)*shade,1.0);
}
half4 main(float2 xy) {
  if(progress<=0.00001) return front.eval(xy);
  float2 q=physical(xy);
  float tilt=(clamp(touchY/size.y,0.0,1.0)*2.0-1.0)*cornerTilt;
  tilt=mix(tilt,angleOverride,useAngleOverride);
  float2 n=float2(-cos(tilt),sin(tilt));
  float r=mix(radiusStart,radiusEnd,clamp(progress,0.0,1.0))*size.x;
  // Starts beyond the free edge, then clears the spine with overshoot.
  float fold=-r+(size.x+2.0*r)*progress;
  float2 origin=float2(fold,touchY);
  float u=dot(q-origin,n);
  half4 result=nextPage.eval(xy);
  float shadow=exp(-abs(u)/(r*0.65))*shadowStrength;
  result=half4(result.rgb*(1.0-shadow),result.a);
  // Flat current sheet, lower cylinder face, upper face, flat paper back.
  if(u<=0.0) result=mix(result,front.eval(xy),coverage(q));
  if(u>=0.0 && u<=r) {
    float theta=asin(clamp(u/r,0.0,1.0));
    float2 source=q+n*(r*theta-u);
    float shade=0.83+0.17*cos(theta);
    result=mix(result,half4(front.eval(physical(source)).rgb*shade,1.0),coverage(source));
    theta=PI-theta;
    source=q+n*(r*theta-u);
    float highlight=0.055*exp(-pow((theta-PI*0.5)/0.3,2.0));
    result=mix(result,backColor(source,0.88+0.12*abs(cos(theta)))+half4(highlight,highlight,highlight,0.0),coverage(source));
  }
  if(u<=0.0) {
    float2 source=q+n*(PI*r-2.0*u);
    result=mix(result,backColor(source,0.98),coverage(source));
  }
  return result;
}
`;


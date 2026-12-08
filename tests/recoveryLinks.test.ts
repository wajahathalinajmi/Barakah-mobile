import {recoveryCredentials} from '../src/services/recoveryLinks';
it('accepts only the configured app scheme and exact recovery route',()=>{expect(recoveryCredentials('barakah://reset-password?code=synthetic',['barakah'])).toEqual({kind:'code',code:'synthetic'});for(const url of ['https://example.invalid/reset-password?code=x','barakah://profile?code=x','barakah-staging://reset-password?code=x','barakah://reset-password/other?code=x','not a url'])expect(recoveryCredentials(url,['barakah'])).toBeNull();});
it.each([
  'barakah://reset-password#access_token=a&refresh_token=b',
  'barakah://reset-password?code=x#access_token=a&refresh_token=b',
  'barakah://reset-password?code=x&refresh_token=r',
  'barakah://reset-password?code=x&code=y',
])('rejects ambiguous or legacy recovery credentials', url => {
  expect(recoveryCredentials(url, ['barakah'])).toBeNull();
});

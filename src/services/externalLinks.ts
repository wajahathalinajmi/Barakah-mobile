import {Alert,Linking} from 'react-native';
export async function openSource(url:string){try{const value=new URL(url);if(value.protocol!=='https:')throw Error('Unsupported link');await Linking.openURL(url);}catch{Alert.alert('Source could not open','The source is unavailable right now. Your place in Barakah is unchanged. Please try again.');}}

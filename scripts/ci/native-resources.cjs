const fs=require('node:fs');
if(process.env.CI!=='true')throw Error('CI-only');
const props='android/gradle.properties';let text=fs.readFileSync(props,'utf8');
text=text.replace(/^org.gradle.jvmargs=.*$/m,'org.gradle.jvmargs=-Xmx2048m -XX:MaxMetaspaceSize=512m');
text+='\norg.gradle.workers.max=1\nkotlin.daemon.jvmargs=-Xmx512m\nkotlin.compiler.execution.strategy=in-process\norg.gradle.caching=true\n';fs.writeFileSync(props,text);
const file='android/build.gradle';const limit=`subprojects { p ->
  ['com.android.library', 'com.android.application'].each { pluginName ->
    p.plugins.withId(pluginName) {
      p.android.defaultConfig.externalNativeBuild.cmake.arguments '-DCMAKE_JOB_POOLS=cloud_compile=1', '-DCMAKE_JOB_POOL_COMPILE=cloud_compile'
    }
  }
}\n`;
fs.writeFileSync(file,limit+fs.readFileSync(file,'utf8'));

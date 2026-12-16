import fs from 'node:fs'
const read=path=>fs.readFileSync(path,'utf8')
const uri=(file,mime)=>'data:'+mime+';base64,'+fs.readFileSync(file).toString('base64')
const assets={}
for(const folder of ['assets/','assets/audio/']) for(const f of fs.readdirSync(folder)){
  const mime={webp:'image/webp',mp3:'audio/mpeg',woff2:'font/woff2'}[f.split('.').pop()]
  if(mime)assets[folder+f]=uri(folder+f,mime)
}
const script=['life','lens','audio','main'].map(n=>read(n+'.mjs')
 .replace(/^import .*$/gm,'').replace(/^export /gm,'')
 .replace(/new URL\('\.\/(assets\/.*)'\s*,import.meta.url\)/g,(_,s)=>"assets['"+s+"']")
 ).join('\n')
const css=read('style.css').replace(/url\((assets\/[^)]+)\)/g,(_,s)=>'url('+assets[s]+')')
const html=read('index.html')
 .replace(/.*rel="preload".*\n/g,'')
 .replace('./favicon.svg',uri('favicon.svg','image/svg+xml'))
 .replace('<link rel="stylesheet" href="./style.css">',()=>'<style>'+css+'</style>')
 .replace('<script type="module" src="./main.mjs"></script>',()=>'<script type="module">const assets='+JSON.stringify(assets)+';\n'+script+'</script>')
const credits=['anton','ibm-plex-mono'].map(f=>read('assets/'+f+'-LICENSE.txt')).join('\n')
fs.mkdirSync('output',{recursive:true})
fs.writeFileSync('output/Strates.html',html+'\n<!--\n'+credits+'\n-->')
fs.writeFileSync('output/standalone.mjs',script)

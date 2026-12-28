export default ({mode})=>{
 const pages=mode==='pages'
 return {
  base:pages?'/snowkin/':'/',
  build:{
   target:'es2018',outDir:pages?'dist-pages':'dist',emptyOutDir:true,
   rollupOptions:{input:pages?['index.html']:['index.html','cards.html']}
  },
  preview:{host:'127.0.0.1',port:4768,strictPort:true}
 }
}

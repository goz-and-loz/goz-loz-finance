/* Service worker: تخزين محلي كامل بعد أول فتح */
var CACHE='glz-fin30-v3';
var ASSETS=[
  './','index.html','manifest.webmanifest',
  'assets/css/app.css',
  'assets/js/data-days.js','assets/js/data-terms.js','assets/js/data-frameworks.js','assets/js/app.js',
  'assets/fonts/cairo-arabic.woff2','assets/fonts/cairo-latin.woff2',
  'assets/icons/icon-192.png','assets/icons/icon-512.png','assets/icons/apple-touch-icon.png','assets/icons/favicon-32.png'
];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(ASSETS);}).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));
});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET') return;
  e.respondWith(
    caches.match(e.request,{ignoreSearch:true}).then(function(hit){
      if(hit) return hit;
      return fetch(e.request).then(function(res){
        var copy=res.clone();
        caches.open(CACHE).then(function(c){c.put(e.request,copy);}).catch(function(){});
        return res;
      }).catch(function(){return caches.match('index.html');});
    })
  );
});

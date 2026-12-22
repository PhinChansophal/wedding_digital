(function(){
var databaseName="weddingInvitationMedia",storeName="media",songKey="backgroundSong";
function openDatabase(){
  return new Promise(function(resolve,reject){
    if(!window.indexedDB){reject(new Error("កម្មវិធីរុករកមិនគាំទ្រការរក្សាទុកបទចម្រៀងទេ"));return}
    var request;
    try{request=window.indexedDB.open(databaseName,1)}
    catch(e){reject(e);return}
    request.onupgradeneeded=function(){
      var database=request.result;
      if(!database.objectStoreNames.contains(storeName))database.createObjectStore(storeName);
    };
    request.onsuccess=function(){resolve(request.result)};
    request.onerror=function(){reject(request.error||new Error("មិនអាចបើកការរក្សាទុកបទចម្រៀងបានទេ"))};
    request.onblocked=function(){reject(new Error("ការរក្សាទុកបទចម្រៀងកំពុងត្រូវបានប្រើដោយផ្ទាំងផ្សេង"))};
  });
}
function runTransaction(mode,operation){
  return openDatabase().then(function(database){
    return new Promise(function(resolve,reject){
      var transaction,result,settled=false;
      function fail(error){
        if(settled)return;
        settled=true;database.close();reject(error||new Error("ការរក្សាទុកបទចម្រៀងបរាជ័យ"));
      }
      try{
        transaction=database.transaction(storeName,mode);
        operation(transaction.objectStore(storeName),function(value){result=value});
      }catch(e){fail(e);return}
      transaction.oncomplete=function(){
        if(settled)return;
        settled=true;database.close();resolve(result);
      };
      transaction.onerror=function(){fail(transaction.error)};
      transaction.onabort=function(){fail(transaction.error)};
    });
  });
}
window.WeddingMusicStorage={
  saveAudio:function(file){
    return runTransaction("readwrite",function(store){
      store.put({blob:file,name:file.name,type:file.type},songKey);
    });
  },
  loadAudio:function(){
    return runTransaction("readonly",function(store,setResult){
      var request=store.get(songKey);
      request.onsuccess=function(){setResult(request.result||null)};
    });
  },
  removeAudio:function(){
    return runTransaction("readwrite",function(store){store.delete(songKey)});
  }
};
})();

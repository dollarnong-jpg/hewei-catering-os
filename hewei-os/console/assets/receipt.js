// Decode and inspect the image on the device. Only amounts with a receipt label are candidates.
window.Receipt=(()=>{
  const base=new URL('ocr/',document.currentScript.src).href
  async function photo(file){
    const img=new Image(),src=URL.createObjectURL(file)
    try{
      img.src=src
      await img.decode()
      const canvas=document.createElement('canvas')
      const scale=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight))
      const w=canvas.width=Math.round(img.naturalWidth*scale)
      const h=canvas.height=Math.round(img.naturalHeight*scale)
      const ctx=canvas.getContext('2d')
      ctx.fillStyle='white'
      ctx.fillRect(0,0,w,h)
      ctx.drawImage(img,0,0,w,h)
      const data=ctx.getImageData(0,0,w,h).data,gray=new Uint8Array(w*h)
      let mean=0,edges=0,contrast=0
      for(let i=0;i<gray.length;i++)mean+=gray[i]=(data[i*4]+2*data[i*4+1]+data[i*4+2])/4
      mean/=gray.length
      for(let i=w+1;i<gray.length-w-1;i++){
        if(i%w===0||i%w===w-1)continue
        contrast+=(gray[i]-mean)**2
        edges+=(4*gray[i]-gray[i-1]-gray[i+1]-gray[i-w]-gray[i+w])**2
      }
      const quality=Math.min(w,h)<220?'分辨率太低':mean<45?'光线太暗':contrast/gray.length<100?'对比度低或过曝':edges/gray.length<50?'照片可能模糊':''
      // Keep OCR at capture resolution and store a smaller JPEG in the business snapshot.
      const copy=document.createElement('canvas')
      const ratio=Math.min(1,1100/Math.max(w,h))
      copy.width=Math.round(w*ratio);copy.height=Math.round(h*ratio)
      copy.getContext('2d').drawImage(canvas,0,0,copy.width,copy.height)
      return {quality,canvas,url:copy.toDataURL('image/jpeg',.68)}
    }finally{URL.revokeObjectURL(src)}
  }
  function parse(text,confidence){
    const s=text.normalize('NFKC').replace(/[ \t]/g,'')
    const dates=new Set(),amounts=new Set()
    for(const [,y,m,d] of s.matchAll(/(20\d\d)[年.\/-](\d{1,2})[月.\/-](\d{1,2})/g)){
      dates.add(y+'-'+m.padStart(2,'0')+'-'+d.padStart(2,'0'))
    }
    const direct=/实收|实付|实际支付|实际收款/
    const label=direct.test(s)?/(?:实收|实付|实际支付|实际收款)(?:金额|总计|合计|营业额|款)?(?:\(元\))?[:¥￥]*([\d,]+(?:\.\d+)?)/g:
      /(?:合计|总计|应付)(?:金额)?(?:\(元\))?[:¥￥]*([\d,]+(?:\.\d+)?)/g
    for(const [,raw] of s.matchAll(label)){
      const amount=Ledger.reportAmount(raw)
      if(amount!==null)amounts.add(amount)
    }
    return {date:dates.size===1?[...dates][0]:null,amount:amounts.size===1?[...amounts][0]:null,
      totalOnly:!direct.test(s),uncertain:confidence<60||!s.trim()}
  }
  async function recognize(canvas){
    let worker,timer,expired=false
    try{
      const run=async()=>{
        if(!window.Tesseract)await new Promise((resolve,reject)=>{
          const script=document.createElement('script')
          script.src=base+'tesseract.min.js'
          script.onload=resolve
          script.onerror=reject
          document.head.append(script)
        })
        if(expired)return {failed:true}
        worker=await Tesseract.createWorker('chi_sim',1,{
          workerPath:base+'worker.min.js',workerBlobURL:false,corePath:base+'tesseract-core-lstm.wasm.js',
          langPath:base,errorHandler:()=>{}
        })
        if(expired){worker.terminate();return {failed:true}}
        const {data}=await worker.recognize(canvas)
        return parse(data.text,data.confidence)
      }
      return await Promise.race([run(),new Promise((_,reject)=>{timer=setTimeout(reject,180000)})])
    }catch{return {failed:true}}
    finally{expired=true;clearTimeout(timer);worker?.terminate()}
  }
  function check(info,date,net,d,store){
    if(!info)return ''
    if(info.quality)return info.quality+'，建议铺平小票、对焦后重拍。金额和日期尚未核验。'
    if(info.failed||info.amount===undefined)return '未完成文字识别，请重拍或手动核对日期与金额。'
    const out=[info.uncertain?'文字识别可信度偏低，请核对原图。':'清晰度初检通过，请核对识别结果。']
    out.push(info.date?info.date+(date===info.date?' 与营业日期一致':' 与营业日期不符'):'未识别到唯一日期')
    if(info.amount==null)out.push('未识别到唯一金额')
    else{
      const n=Ledger.reportAmount(net)
      const label=info.totalOnly?'票面合计（非确认实收）':'票面实收'
      out.push(label+' ¥'+info.amount.toFixed(2)+(n===null?'，请填写日报实收':n===info.amount?' 与日报实收一致':' 与日报实收不符'))
      const pos=Ledger.daily({...d,revenueDays:[]}).find(r=>r.date===date&&r.store===store)
      if(pos)out.push('系统当日收银 ¥'+pos.net.toFixed(2)+(info.amount===pos.net?'，与票面一致':'，与票面不符'))
    }
    out.push('单笔小票可能与全天合计不同，系统不会自动改写金额。')
    return out.join('\n')
  }
  return {photo,recognize,parse,check}
})()

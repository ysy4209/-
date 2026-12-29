/* Local-only XLSX/CSV template and import support. No uploads to servers. */
const TeacherExcel = (() => {
  const headers = ["강사명","분야","연락처","이메일","기타사항"];
  const categories = ["리더십 역량","디지털 역량","환경 역량","신체 역량","기타"];
  const maxRows = 5000, maxFile = 10 * 1024 * 1024, maxPart = 30 * 1024 * 1024;
  const encoder = new TextEncoder(), decoder = new TextDecoder();
  const xml = v => String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
  const xmlHead = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const crcTable = Uint32Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0;});
  function crc32(bytes){let c=0xffffffff;for(const b of bytes)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0;}
  function join(parts){const out=new Uint8Array(parts.reduce((n,b)=>n+b.length,0));let pos=0;for(const b of parts){out.set(b,pos);pos+=b.length;}return out;}
  function zipStore(files){
    const locals=[],centers=[];let offset=0;
    for(const [name,content] of Object.entries(files)){
      const n=encoder.encode(name), data=encoder.encode(content), crc=crc32(data);
      const local=new Uint8Array(30+n.length), l=new DataView(local.buffer);
      l.setUint32(0,0x04034b50,true);l.setUint16(4,20,true);l.setUint16(6,0x800,true);l.setUint16(12,0x21,true);l.setUint32(14,crc,true);l.setUint32(18,data.length,true);l.setUint32(22,data.length,true);l.setUint16(26,n.length,true);local.set(n,30);
      const central=new Uint8Array(46+n.length), c=new DataView(central.buffer);
      c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x800,true);c.setUint16(14,0x21,true);c.setUint32(16,crc,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);c.setUint16(28,n.length,true);c.setUint32(42,offset,true);central.set(n,46);
      locals.push(local,data);centers.push(central);offset+=local.length+data.length;
    }
    const centralSize=centers.reduce((n,b)=>n+b.length,0), end=new Uint8Array(22), e=new DataView(end.buffer);
    e.setUint32(0,0x06054b50,true);e.setUint16(8,centers.length,true);e.setUint16(10,centers.length,true);e.setUint32(12,centralSize,true);e.setUint32(16,offset,true);
    return join([...locals,...centers,end]);
  }
  function makeTemplate(){
    const ns="http://schemas.openxmlformats.org/spreadsheetml/2006/main";
    const relNs="http://schemas.openxmlformats.org/officeDocument/2006/relationships";
    const ctNs="http://schemas.openxmlformats.org/package/2006/content-types";
    const pkgNs="http://schemas.openxmlformats.org/package/2006/relationships";
    const row=headers.map((v,i)=>'<c r="'+String.fromCharCode(65+i)+'1" t="inlineStr" s="1"><is><t>'+xml(v)+'</t></is></c>').join("");
    return zipStore({
      "[Content_Types].xml":xmlHead+'<Types xmlns="'+ctNs+'"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
      "_rels/.rels":xmlHead+'<Relationships xmlns="'+pkgNs+'"><Relationship Id="rId1" Type="'+relNs+'/officeDocument" Target="xl/workbook.xml"/></Relationships>',
      "xl/workbook.xml":xmlHead+'<workbook xmlns="'+ns+'" xmlns:r="'+relNs+'"><sheets><sheet name="강사 등록" sheetId="1" r:id="rId1"/></sheets><calcPr calcMode="auto"/></workbook>',
      "xl/_rels/workbook.xml.rels":xmlHead+'<Relationships xmlns="'+pkgNs+'"><Relationship Id="rId1" Type="'+relNs+'/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="'+relNs+'/styles" Target="styles.xml"/></Relationships>',
      "xl/styles.xml":xmlHead+'<styleSheet xmlns="'+ns+'"><fonts count="2"><font><sz val="10"/><name val="맑은 고딕"/></font><font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="맑은 고딕"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF315FBE"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"><alignment vertical="center"/></xf><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"><alignment vertical="center"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>',
      "xl/worksheets/sheet1.xml":xmlHead+'<worksheet xmlns="'+ns+'"><dimension ref="A1:E1"/><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A2" sqref="A2"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="18"/><cols><col min="1" max="1" width="18" style="2" customWidth="1"/><col min="2" max="2" width="23" style="2" customWidth="1"/><col min="3" max="3" width="22" style="2" customWidth="1"/><col min="4" max="4" width="34" style="2" customWidth="1"/><col min="5" max="5" width="48" style="2" customWidth="1"/></cols><sheetData><row r="1" ht="25" customHeight="1">'+row+'</row></sheetData><dataValidations count="1"><dataValidation type="list" allowBlank="1" showErrorMessage="1" showInputMessage="1" errorTitle="분야 확인" error="목록에 있는 분야를 선택해 주세요." promptTitle="분야 선택" prompt="다섯 가지 분야 중 하나를 선택하세요." sqref="B2:B'+(maxRows+1)+'"><formula1>'+xml('"'+categories.join(',')+'"')+'</formula1></dataValidation></dataValidations></worksheet>'
    });
  }
  function openZip(buffer){
    const bytes=new Uint8Array(buffer), v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
    if(bytes.length>maxFile||bytes.length<22)throw Error("10MB 이하의 정상적인 .xlsx 파일을 선택해 주세요.");
    let eocd=-1;
    for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65557);i--)if(v.getUint32(i,true)===0x06054b50&&i+22+v.getUint16(i+20,true)===bytes.length){eocd=i;break;}
    if(eocd<0)throw Error("엑셀 파일 형식을 읽을 수 없습니다. .xlsx로 다시 저장해 주세요.");
    const count=v.getUint16(eocd+10,true), size=v.getUint32(eocd+12,true), start=v.getUint32(eocd+16,true), entries=new Map();
    if(count>10000||start+size>eocd)throw Error("엑셀 파일 구조를 확인해 주세요.");
    let p=start;
    for(let i=0;i<count;i++){
      if(p+46>bytes.length||v.getUint32(p,true)!==0x02014b50)throw Error("엑셀 압축 정보가 올바르지 않습니다.");
      const flag=v.getUint16(p+8,true),method=v.getUint16(p+10,true),crc=v.getUint32(p+16,true),compressed=v.getUint32(p+20,true),uncompressed=v.getUint32(p+24,true),nameLen=v.getUint16(p+28,true),extraLen=v.getUint16(p+30,true),commentLen=v.getUint16(p+32,true),local=v.getUint32(p+42,true);
      if(p+46+nameLen+extraLen+commentLen>eocd)throw Error("잘못된 엑셀 파일입니다.");
      const name=decoder.decode(bytes.subarray(p+46,p+46+nameLen));entries.set(name,{flag,method,crc,compressed,uncompressed,local});
      p+=46+nameLen+extraLen+commentLen;
    }
    return {has:n=>entries.has(n),async read(name){
      const a=entries.get(name);if(!a)throw Error("엑셀 내부에 필요한 시트 정보가 없습니다.");
      if((a.flag&1)||a.uncompressed>maxPart||a.local+30>bytes.length||v.getUint32(a.local,true)!==0x04034b50)throw Error("암호화되었거나 너무 큰 엑셀 파일은 등록할 수 없습니다.");
      const from=a.local+30+v.getUint16(a.local+26,true)+v.getUint16(a.local+28,true);
      if(from+a.compressed>bytes.length)throw Error("엑셀 파일이 손상되었습니다.");
      let data=bytes.subarray(from,from+a.compressed);
      if(a.method===8){
        if(typeof DecompressionStream==="undefined")throw Error("현재 브라우저가 .xlsx 압축 해제를 지원하지 않습니다. 최신 Chrome/Edge 또는 CSV UTF-8을 사용해 주세요.");
        let stream;try{stream=new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));}catch{throw Error("현재 브라우저에서는 CSV UTF-8로 올려 주세요.");}
        const reader=stream.getReader(),parts=[];let received=0;
        for(;;){const {done,value}=await reader.read();if(done)break;received+=value.length;if(received>maxPart||received>a.uncompressed){await reader.cancel();throw Error("엑셀 압축 정보가 올바르지 않습니다.");}parts.push(value);}
        data=join(parts);
      }else if(a.method!==0)throw Error("지원하지 않는 엑셀 압축 형식입니다.");
      if(data.length!==a.uncompressed||crc32(data)!==a.crc)throw Error("엑셀 파일이 손상되었습니다.");
      return decoder.decode(data);
    }};
  }
  function parseXml(text){
    const doc=new DOMParser().parseFromString(text,"application/xml");
    if(doc.getElementsByTagName("parsererror").length)throw Error("엑셀 내부 XML 파일을 읽을 수 없습니다.");
    return doc;
  }
  const elems=(el,tag)=>Array.from(el.getElementsByTagNameNS("*",tag));
  const first=(el,tag)=>elems(el,tag)[0];
  const content=(el,tag)=>first(el,tag)?.textContent??"";
  const texts=el=>el?elems(el,"t").map(x=>x.textContent).join(""):"";
  function absolutePart(base,target){
    const out=[];for(const p of (target.startsWith("/")?target.slice(1):base+"/"+target).split("/")){if(p==="..")out.pop();else if(p&&p!==".")out.push(p);}
    return out.join("/");
  }
  function colIndex(ref){const m=/^([A-Z]+)\d+$/.exec(ref||"");if(!m)return -1;let idx=0;for(const c of m[1])idx=idx*26+c.charCodeAt(0)-64;return idx-1;}
  async function parseXlsx(buffer, sheetName=null){
    const zip=openZip(buffer), book=parseXml(await zip.read("xl/workbook.xml")), rel=parseXml(await zip.read("xl/_rels/workbook.xml.rels"));
    const rels=elems(rel,"Relationship"), sheets=elems(book,"sheet");
    const sheet=sheetName!==null?sheets.find(s=>s.getAttribute("name")===sheetName):(sheets.find(s=>s.getAttribute("name")==="강사 등록")||sheets[0]);
    if(!sheet)throw Error(sheetName!==null?"엑셀에서 선택한 시트( "+sheetName+" )를 찾을 수 없습니다.":"엑셀에 작성된 시트가 없습니다.");
    const rId=sheet.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships","id")||sheet.getAttribute("r:id");
    const relation=rels.find(x=>x.getAttribute("Id")===rId&&x.getAttribute("TargetMode")!=="External");
    if(!relation)throw Error("엑셀 시트 연결을 확인해 주세요.");
    const sharedRel=rels.find(x=>x.getAttribute("Type")?.endsWith("/sharedStrings")&&x.getAttribute("TargetMode")!=="External");
    const sharedPart=sharedRel?absolutePart("xl",sharedRel.getAttribute("Target")):"xl/sharedStrings.xml";
    const shared=zip.has(sharedPart)?elems(parseXml(await zip.read(sharedPart)),"si").map(texts):[];
    const doc=parseXml(await zip.read(absolutePart("xl",relation.getAttribute("Target"))));
    const rows=[];
    for(const row of elems(doc,"row")){
      const r=Number(row.getAttribute("r"))||rows.length+1,values=[];let sequential=0;
      for(const c of elems(row,"c")){
        const index=colIndex(c.getAttribute("r"));const i=index<0?sequential:index;sequential=i+1;
        if(i>=100)continue;
        const type=c.getAttribute("t"),value=content(c,"v");
        let result=type==="s"?shared[Number(value)]??"":type==="inlineStr"?texts(first(c,"is")):value;
        if(type==="e")result="#엑셀 오류";
        values[i]=String(result);
      }
      if(values.some(x=>String(x??"").trim()!==""))rows.push({number:r,values});
      if(rows.length>maxRows+(sheetName!==null?5:1))throw Error("한 번에 최대 "+maxRows+"명까지 읽을 수 있습니다.");
    }
    return rows;
  }
  return {headers,categories,maxRows,maxFile,makeTemplate,parseXlsx};
})();

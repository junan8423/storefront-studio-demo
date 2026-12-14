// Adds story blocks and a detail template to each sample. Run after tools/sample.py and
// tools/industry_samples.py, which rebuild the sample files without blocks:
//   node tools/sample_blocks.js
// Block photos reuse photos already in the same sample ('hero', 'story' or a product id),
// so no new images are fetched. Copy is made up for the demo brands and makes no claims
// that would need proof (no reviews, rankings or test results).
'use strict';
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const plan={
  beauty:{file:'sample.js',global:'YunluStudioSample',detail:'story-a',product:'toner',blocks:[
    ['hero','세안 후 첫 단계를 가볍게','물처럼 가벼운 토너가 세안 후 비어 있는 피부를 먼저 채웁니다. 화장솜 없이 손바닥으로 두드려도 충분합니다.'],
    ['','세안 직후 당김이 느껴진다면','세안하고 몇 분 지나지 않아 피부가 당긴다면, 다음 단계 전에 수분을 먼저 채워 줄 첫 단계가 필요합니다.'],
    ['story','녹차 추출물을 담은 물 제형','녹차 추출물을 담은 가벼운 물 제형으로 설계했습니다. 전성분과 함량은 제품 확정 후 공개합니다.'],
    ['green-set','세럼, 크림과 이어 쓰기','토너, 세럼, 크림 순서로 쓰면 같은 녹차 라인의 향과 제형이 자연스럽게 이어집니다.']]},
  food:{file:'samples/food.js',global:'food',detail:'use-a',product:'food-1',blocks:[
    ['hero','그릇에 담기','그래놀라 40 g을 그릇에 담습니다. 성인 한 끼 기준으로 한 줌 정도입니다.'],
    ['','우유나 요거트 붓기','차가운 우유나 플레인 요거트를 붓고 1분쯤 두면 귀리가 살짝 부드러워집니다.'],
    ['food-4','과일과 꿀 곁들이기','제철 딸기나 아카시아 꿀 한 스푼을 올리면 단맛이 자연스럽게 더해집니다.'],
    ['food-3','커피와 함께 마무리','산미가 은은한 원두로 내린 커피와 함께 아침 식탁을 마무리합니다.']]},
  fashion:{file:'samples/fashion.js',global:'fashion',detail:'gallery-a',product:'fashion-1',blocks:[
    ['hero','연출 사진',''],
    ['fashion-6','이렇게 입어요','면 치노 팬츠, 캔버스 스니커즈와 가볍게 맞춰 입기 좋습니다.'],
    ['','소재와 촉감','옥스퍼드 조직 특유의 도톰한 결이 있어 세탁 후에도 형태가 쉽게 무너지지 않습니다.'],
    ['','핏','어깨선이 살짝 내려오는 여유 있는 핏입니다. 정사이즈를 권하며, 실측은 사이즈 가이드를 확인하세요.'],
    ['fashion-7','여름 코디','라피아 햇과 함께 여름 나들이 차림으로 입어 보세요.']]},
  living:{file:'samples/living.js',global:'living',detail:'use-b',product:'living-7',blocks:[
    ['hero','주말 오후에','거실 탁자 위에 두 잔을 나란히 놓고 천천히 마시는 시간에 어울립니다.'],
    ['','둘이 함께 쓰는 집에','같은 머그 두 개가 한 세트라 둘이 사는 집에 선물하기 좋습니다.'],
    ['living-4','디저트와 함께','결그릇 접시와 함께 차리면 색과 질감이 자연스럽게 어울립니다.'],
    ['living-2','저녁 시간에','소이 캔들을 켜 두고 따뜻한 차 한 잔을 담아 보세요.']]},
  health:{file:'samples/health.js',global:'health',detail:'basic-b',product:'health-1',blocks:[
    ['hero','하루 한 정, 물 한 잔과 함께','아침 식사 뒤 물 한 잔과 함께 한 정. 복잡한 순서 없이 매일 챙기기 쉽게 만들었습니다.'],
    ['','식약처가 인정한 비타민C의 기능','비타민C는 결합조직 형성과 기능유지, 철의 흡수, 유해산소로부터 세포를 보호하는 데 필요합니다.'],
    ['story','섭취 전 확인하세요','특정 질환이 있거나 알레르기 체질이라면 섭취 전 전문가와 상담하세요. 이상사례가 생기면 섭취를 멈추고 고객센터로 알려 주세요.']]},
  tech:{file:'samples/tech.js',global:'tech',detail:'basic-b',product:'tech-1',blocks:[
    ['hero','핵심 특징','손바닥만 한 크기에 블루투스 연결과 충전식 배터리를 담았습니다. 재생 시간과 출력은 실제 사양서 기준으로 상품 정보에 적습니다.'],
    ['','사용 방법','전원 버튼을 길게 눌러 연결 대기 상태로 바꾼 뒤, 휴대폰 블루투스 목록에서 기기를 고릅니다.'],
    ['','구성품','스피커 본체, USB-C 충전 케이블, 사용 설명서']]}
};
for(const [industry,p] of Object.entries(plan)){
  const file=path.join(root,p.file),text=fs.readFileSync(file,'utf8');
  const start=text.indexOf('={',text.indexOf(p.global))+1,end=text.lastIndexOf('}')+1;
  const data=JSON.parse(text.slice(start,end));
  const photo=key=>!key?'':key==='hero'?data.hero:key==='story'?data.storyImage:data.products.find(x=>x.id===key)?.image;
  const product=data.products.find(x=>x.id===p.product);
  if(!product)throw new Error(industry+': no product '+p.product);
  product.blocks=p.blocks.map(([key,title,body])=>{
    const image=photo(key);
    if(key&&!image)throw new Error(industry+': no photo '+key);
    return {title,text:body,image:image||''};
  });
  data.detailTemplate=p.detail;
  fs.writeFileSync(file,text.slice(0,start)+JSON.stringify(data)+text.slice(end));
  console.log(industry,p.detail,product.name,product.blocks.length+' blocks',(fs.statSync(file).size/1024|0)+' KB');
}

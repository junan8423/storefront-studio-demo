'use strict';
// Brand, shopping guide, terms and privacy pages, plus editable legal drafts built from the project's own settings.
// Self-contained so the built storefront can embed this source next to the other page kits.
// Drafts are starting points only: every screen and export marks them for legal review until the operator ticks "검토 완료".
function StudioInfoKit(){
  const ids=['brand','guide','terms','privacy'];
  const PAY={card:'신용·체크카드',bank:'무통장 입금',vbank:'가상계좌',transfer:'실시간 계좌이체',phone:'휴대폰 결제',naverpay:'네이버페이',kakaopay:'카카오페이',tosspay:'토스페이'};
  const SOCIAL={kakao:'카카오',naver:'네이버',passport:'쇼핑패스포트',apple:'Apple'};
  const won=n=>Number(n||0).toLocaleString('ko-KR')+'원';
  const dot=d=>d?d.replaceAll('-','.'):'';
  const digits=s=>String(s||'').replace(/\D/g,'');
  const ftc=no=>digits(no).length===10?'https://www.ftc.go.kr/bizCommPop.do?wrkr_no='+digits(no):'';
  const ask=what=>'[확인 필요: '+what+']';

  // ---- drafts ----------------------------------------------------------------
  // d: {brand, biz, cs, member, shop, shipping, today, pixel}
  function facts(d){
    const B=d.biz||{},M=d.member||{},cs=d.cs||{};
    return {
      company:B.name||ask('상호'),ceo:B.ceo||ask('대표자'),mall:d.brand||ask('쇼핑몰 이름'),
      phone:cs.phone||ask('고객센터 전화'),email:cs.email||ask('고객센터 이메일'),
      pays:Object.keys(PAY).filter(k=>M.pay&&M.pay[k]).map(k=>PAY[k]),
      socials:Object.keys(SOCIAL).filter(k=>M.social&&M.social[k]).map(k=>SOCIAL[k]),
      date:dot(d.today)
    };
  }
  function draftTerms(d){
    const F=facts(d),M=d.member||{};
    const fee=M.returnFee?'편도 '+won(M.returnFee):ask('반품 배송비');
    const xfee=M.exchangeFee?'왕복 '+won(M.exchangeFee):ask('교환 배송비');
    return [
`이 약관은 공정거래위원회 전자상거래(인터넷사이버몰) 표준약관의 구성을 따라 쇼핑몰 설정 값으로 만든 초안입니다. 게시 전에 법률 검토를 받고, 실제 운영 방식과 다른 문장은 고쳐 주세요.`,
`제1조(목적)
이 약관은 ${F.company}(이하 "회사")가 운영하는 ${F.mall} 온라인 쇼핑몰(이하 "몰")에서 제공하는 전자상거래 관련 서비스를 이용할 때 회사와 이용자의 권리·의무 및 책임 사항을 정하는 것을 목적으로 합니다.`,
`제2조(정의)
① "몰"이란 회사가 재화 또는 용역(이하 "재화 등")을 이용자에게 제공하기 위하여 정보통신설비를 이용하여 재화 등을 거래할 수 있도록 설정한 가상의 영업장을 말합니다.
② "이용자"란 "몰"에 접속하여 이 약관에 따라 "몰"이 제공하는 서비스를 받는 회원 및 비회원을 말합니다.
③ "회원"이란 "몰"에 회원등록을 한 자로서 계속적으로 "몰"이 제공하는 서비스를 이용할 수 있는 자를 말합니다.
④ "비회원"이란 회원에 가입하지 않고 "몰"이 제공하는 서비스를 이용하는 자를 말합니다.`,
`제3조(약관 등의 명시와 설명 및 개정)
① 회사는 이 약관의 내용과 상호, 대표자 성명, 영업소 소재지 주소, 전화번호, 전자우편주소, 사업자등록번호, 통신판매업 신고번호, 개인정보 보호책임자 등을 이용자가 쉽게 알 수 있도록 "몰"의 화면에 게시합니다.
② 회사는 관련 법령을 위반하지 않는 범위에서 이 약관을 개정할 수 있습니다.
③ 회사가 약관을 개정할 경우에는 적용일자와 개정 사유를 밝혀 현행 약관과 함께 적용일자 7일 전부터 적용일자 전날까지 공지합니다. 이용자에게 불리하게 바꾸는 경우에는 30일 이상의 유예 기간을 두고 공지합니다.
④ 이 약관에서 정하지 않은 사항은 「전자상거래 등에서의 소비자보호에 관한 법률」, 「약관의 규제에 관한 법률」 등 관계 법령과 상관례에 따릅니다.`,
`제4조(서비스의 제공 및 변경)
① 회사는 재화 등에 대한 정보 제공 및 구매계약의 체결, 구매계약이 체결된 재화 등의 배송, 그 밖에 회사가 정하는 업무를 수행합니다.
② 재화 등의 품절 또는 기술적 사양의 변경 등으로 내용을 바꿀 경우에는 바뀐 내용과 제공일자를 명시하여 즉시 공지합니다.`,
`제5조(서비스의 중단)
① 회사는 정보통신설비의 보수·점검·교체 및 고장, 통신의 두절 등의 사유가 발생한 경우에는 서비스 제공을 일시적으로 중단할 수 있습니다.
② 이 경우 회사는 제8조에 정한 방법으로 이용자에게 알립니다.`,
`제6조(회원가입)
① 이용자는 회사가 정한 가입 양식에 따라 회원정보를 기입한 후 이 약관에 동의한다는 의사표시를 함으로써 회원가입을 신청합니다.${M.age14!==false?'\n② 회사는 만 14세 미만 아동의 회원가입 신청을 받지 않습니다.':''}
${M.age14!==false?'③':'②'} 회사는 가입 신청자가 다른 사람의 명의를 이용하거나 허위 내용을 등록한 경우 승낙하지 않거나 사후에 회원 자격을 상실시킬 수 있습니다.${F.socials.length?'\n'+(M.age14!==false?'④':'③')+' 이용자는 '+F.socials.join(', ')+' 계정으로 간편하게 가입할 수 있으며, 이 경우에도 이 약관이 적용됩니다.':''}`,
`제7조(회원 탈퇴 및 자격 상실 등)
① 회원은 언제든지 탈퇴를 요청할 수 있으며 회사는 즉시 회원 탈퇴를 처리합니다.
② 회원이 가입 신청 시 허위 내용을 등록하거나, 다른 사람의 서비스 이용을 방해하거나 그 정보를 도용하는 경우, 법령과 이 약관이 금지하는 행위를 하는 경우 회사는 회원 자격을 제한하거나 상실시킬 수 있습니다.`,
`제8조(회원에 대한 통지)
① 회사가 회원에게 통지하는 경우 회원이 지정한 전자우편 주소나 휴대폰 문자 등으로 할 수 있습니다.
② 불특정 다수 회원에게 통지하는 경우 1주일 이상 "몰" 게시판에 게시함으로써 개별 통지를 대신할 수 있습니다.`,
`제9조(구매신청)
이용자는 "몰"에서 다음 방법으로 구매를 신청하며, 회사는 이용자가 구매를 신청할 때 각 내용을 알기 쉽게 제공합니다.
1. 재화 등의 검색 및 선택
2. 받는 사람의 성명, 주소, 전화번호, 전자우편주소 등의 입력
3. 약관 내용, 청약철회권이 제한되는 서비스, 배송료 등 비용 부담과 관련한 내용에 대한 확인
4. 결제 방법의 선택`,
`제10조(계약의 성립)
① 회사는 구매신청 내용에 허위·기재 누락·오기가 있는 경우 등에는 승낙하지 않을 수 있습니다.
② 회사의 승낙이 제12조 제1항의 수신확인통지 형태로 이용자에게 도달한 때에 계약이 성립한 것으로 봅니다.`,
`제11조(지급 방법)
"몰"에서 구매한 재화 등의 대금은 다음 방법 중 이용 가능한 방법으로 지급할 수 있습니다.
${F.pays.length?F.pays.map(x=>'- '+x).join('\n'):'- '+ask('결제 수단')}${M.pay&&M.pay.bank?'\n무통장 입금은 주문일부터 '+(M.bankDays||3)+'일 안에 입금하지 않으면 주문이 자동으로 취소됩니다.':''}`,
`제12조(수신확인통지·구매신청 변경 및 취소)
① 회사는 이용자의 구매신청이 있는 경우 이용자에게 수신확인통지를 합니다.
② 수신확인통지를 받은 이용자는 의사표시의 불일치 등이 있는 경우 수신확인통지를 받은 후 즉시 구매신청 변경 및 취소를 요청할 수 있고, 회사는 배송 전에 요청이 있으면 지체 없이 처리합니다.`,
`제13조(재화 등의 공급)
① 회사는 이용자와 공급 시기에 관하여 따로 약정이 없는 한, 이용자가 청약을 한 날부터 7일 이내에 재화 등을 배송할 수 있도록 필요한 조치를 합니다.
② 배송 방법, 배송비, 배송 기간은 이용 안내와 상품 화면에 표시합니다.`,
`제14조(환급)
회사는 이용자가 구매 신청한 재화 등이 품절 등의 사유로 인도 또는 제공을 할 수 없을 때에는 지체 없이 그 사유를 이용자에게 알리고, 대금을 받은 경우에는 대금을 받은 날부터 3영업일 이내에 환급하거나 환급에 필요한 조치를 합니다.`,
`제15조(청약철회 등)
① 이용자는 계약 내용에 관한 서면을 받은 날(그보다 재화 등의 공급이 늦게 이루어진 경우에는 재화 등을 공급받거나 공급이 시작된 날)부터 7일 이내에 청약을 철회할 수 있습니다.
② 이용자는 재화 등을 배송받은 경우 다음 각 호에 해당하면 반품 및 교환을 할 수 없습니다.
1. 이용자에게 책임 있는 사유로 재화 등이 멸실 또는 훼손된 경우(재화 등의 내용을 확인하기 위하여 포장 등을 훼손한 경우는 제외)
2. 이용자의 사용 또는 일부 소비로 재화 등의 가치가 현저히 감소한 경우
3. 시간의 경과로 재판매가 곤란할 정도로 재화 등의 가치가 현저히 감소한 경우
4. 같은 성능을 지닌 재화 등으로 복제가 가능한 경우 그 원본인 재화 등의 포장을 훼손한 경우
③ 제2항 제2호부터 제4호까지의 경우 회사가 청약철회 등이 제한되는 사실을 소비자가 쉽게 알 수 있는 곳에 명기하거나 시용상품을 제공하는 등의 조치를 하지 않았다면 청약철회 등이 제한되지 않습니다.
④ 재화 등의 내용이 표시·광고 내용과 다르거나 계약 내용과 다르게 이행된 때에는 공급받은 날부터 3개월 이내, 그 사실을 안 날 또는 알 수 있었던 날부터 30일 이내에 청약철회 등을 할 수 있습니다.`,
`제16조(청약철회 등의 효과)
① 회사는 이용자로부터 재화 등을 반환받은 경우 3영업일 이내에 이미 지급받은 대금을 환급합니다.
② 이용자의 단순 변심 등으로 청약철회 등을 하는 경우 재화 등의 반환에 필요한 비용은 이용자가 부담합니다(반품 ${fee}, 교환 ${xfee}). 회사는 이용자에게 청약철회 등을 이유로 위약금이나 손해배상을 청구하지 않습니다.
③ 재화 등의 내용이 표시·광고 내용과 다르거나 계약 내용과 다르게 이행되어 청약철회 등을 하는 경우 반환에 필요한 비용은 회사가 부담합니다.`,
`제17조(개인정보 보호)
회사는 이용자의 개인정보를 「개인정보 보호법」 등 관계 법령과 "몰"에 게시한 개인정보 처리방침에 따라 처리합니다.`,
`제18조(회사의 의무)
① 회사는 법령과 이 약관이 금지하거나 공서양속에 반하는 행위를 하지 않으며, 지속적이고 안정적으로 재화 등을 제공하는 데 최선을 다합니다.
② 회사는 이용자가 안전하게 서비스를 이용할 수 있도록 개인정보 보호를 위한 보안 시스템을 갖춥니다.
③ 회사는 상품에 대하여 「표시·광고의 공정화에 관한 법률」을 위반하는 부당한 표시·광고를 하지 않습니다.`,
`제19조(회원의 아이디 및 비밀번호에 대한 의무)
① 아이디와 비밀번호의 관리 책임은 회원에게 있습니다.
② 회원은 자신의 아이디와 비밀번호를 제3자가 이용하게 해서는 안 되며, 도용 사실을 안 경우 바로 회사에 알리고 안내에 따라야 합니다.`,
`제20조(이용자의 의무)
이용자는 신청 또는 변경 시 허위 내용의 등록, 다른 사람의 정보 도용, 회사가 게시한 정보의 무단 변경, 회사와 제3자의 저작권 등 지식재산권 침해, 회사와 제3자의 명예를 훼손하거나 업무를 방해하는 행위를 해서는 안 됩니다.`,
`제21조(저작권의 귀속 및 이용 제한)
① 회사가 작성한 저작물에 대한 저작권과 그 밖의 지식재산권은 회사에 귀속합니다.
② 이용자는 "몰"을 이용하여 얻은 정보 중 회사에 지식재산권이 귀속된 정보를 회사의 사전 승낙 없이 복제, 송신, 출판, 배포, 방송 등의 방법으로 영리 목적에 이용하거나 제3자에게 이용하게 해서는 안 됩니다.`,
`제22조(분쟁 해결)
① 회사는 이용자가 제기하는 정당한 의견이나 불만을 반영하고 그 피해를 보상 처리하기 위하여 고객센터(${F.phone}, ${F.email})를 운영합니다.
② 회사와 이용자 사이에 발생한 전자상거래 분쟁과 관련하여 이용자의 피해구제 신청이 있는 경우에는 공정거래위원회 또는 시·도지사가 의뢰하는 분쟁조정기관의 조정에 따를 수 있습니다.`,
`제23조(재판권 및 준거법)
① 회사와 이용자 간에 발생한 전자상거래 분쟁에 관한 소송은 「민사소송법」에 따른 관할 법원에 제기합니다.
② 회사와 이용자 간에 제기된 전자상거래 소송에는 대한민국 법을 적용합니다.`,
`부칙
이 약관은 ${F.date||ask('시행일')}부터 시행합니다.`
    ].join('\n\n');
  }
  function draftPrivacy(d){
    const F=facts(d),B=d.biz||{},M=d.member||{};
    const officer=B.officer||ask('개인정보 보호책임자 성명'),officerMail=B.officerMail||F.email;
    const easy=[M.pay&&M.pay.naverpay&&'네이버페이',M.pay&&M.pay.kakaopay&&'카카오페이',M.pay&&M.pay.tosspay&&'토스페이'].filter(Boolean);
    return [
`이 개인정보 처리방침은 개인정보보호위원회 「개인정보 처리방침 작성지침」의 필수 항목 순서를 따라 쇼핑몰 설정 값으로 만든 초안입니다. 실제로 수집하는 항목, 위탁 업체, 보유 기간과 다르면 고치고, 게시 전에 법률 검토를 받아 주세요.

${F.company}(이하 "회사")는 「개인정보 보호법」에 따라 정보주체의 개인정보를 보호하고 이와 관련한 고충을 신속하고 원활하게 처리할 수 있도록 다음과 같이 개인정보 처리방침을 수립·공개합니다.`,
`1. 개인정보의 처리 목적
회사는 다음 목적을 위하여 개인정보를 처리하며, 목적이 바뀌는 경우에는 「개인정보 보호법」에 따라 필요한 조치를 합니다.
- 회원 가입 및 관리: 회원 식별, 가입 의사 확인, 부정 이용 방지, 각종 고지·통지, 탈퇴 처리
- 재화 판매: 주문 접수, 결제, 배송, 교환·반품·환불 처리
- 고객 상담: 문의 응대, 불만 처리, 처리 결과 안내${M.marketing!==false?'\n- (선택 동의 시) 마케팅: 이벤트·혜택 정보 안내':''}`,
`2. 처리하는 개인정보의 항목
- 회원 가입(필수): 아이디, 비밀번호, 이름, 휴대폰 번호, 이메일${F.socials.length?'\n- 간편 로그인('+F.socials.join(', ')+'): 각 서비스에서 제공받는 항목 '+ask('연동 설정에서 받는 항목'):''}
- 주문·배송: 주문자 이름·휴대폰 번호·이메일, 받는 분 이름·휴대폰 번호·주소, 결제 기록
- 비회원 주문: 주문자 이름·휴대폰 번호, 받는 분 정보, 주문 조회 비밀번호${M.pay&&M.pay.bank?'\n- 무통장 입금 환불: 은행명, 계좌번호, 예금주':''}
- 서비스 이용 과정에서 자동 생성: 접속 IP 정보, 쿠키, 접속 일시, 서비스 이용 기록${M.marketing!==false?'\n- (선택) 마케팅 정보 수신: 휴대폰 번호, 이메일':''}`,
`3. 개인정보의 처리 및 보유 기간
① 회사는 법령에 따른 보유 기간 또는 정보주체에게 동의받은 보유 기간 안에서 개인정보를 처리·보유합니다.
- 회원 정보: 회원 탈퇴 시까지
- 비회원 주문 정보: 주문 처리 완료 후 관계 법령에 따른 기간까지
② 다만, 다음 기록은 관계 법령에 따라 정해진 기간 동안 보관합니다.
- 계약 또는 청약철회 등에 관한 기록: 5년 (「전자상거래 등에서의 소비자보호에 관한 법률」)
- 대금 결제 및 재화 등의 공급에 관한 기록: 5년 (같은 법)
- 소비자의 불만 또는 분쟁 처리에 관한 기록: 3년 (같은 법)
- 표시·광고에 관한 기록: 6개월 (같은 법)
- 웹사이트 방문에 관한 기록: 3개월 (「통신비밀보호법」)`,
`4. 개인정보의 파기 절차 및 방법
① 회사는 보유 기간이 지나거나 처리 목적이 달성되는 등 개인정보가 필요 없게 되면 지체 없이 파기합니다.
② 법령에 따라 계속 보존해야 하는 경우에는 해당 개인정보를 별도의 데이터베이스로 옮기거나 보관 장소를 달리하여 보존합니다.
③ 전자적 파일 형태의 정보는 복구할 수 없는 방법으로 삭제하고, 종이 문서는 분쇄하거나 소각합니다.`,
`5. 개인정보의 제3자 제공
회사는 정보주체의 동의, 법률의 특별한 규정 등 「개인정보 보호법」이 허용하는 경우에만 개인정보를 제3자에게 제공합니다.
${easy.length?'- '+easy.join(', ')+' 결제를 선택한 경우 결제 처리에 필요한 정보 '+ask('제3자 제공인지 위탁인지, 받는 자·목적·항목·보유 기간'):'- 현재 제3자에게 제공하는 개인정보: 없음 '+ask('실제로 제공하는 곳이 있으면 받는 자·목적·항목·보유 기간')}`,
`6. 개인정보 처리 업무의 위탁
회사는 원활한 업무 처리를 위하여 다음과 같이 개인정보 처리 업무를 위탁합니다. 위탁 계약 시 개인정보가 안전하게 관리될 수 있도록 필요한 사항을 규정하고, 수탁자가 바뀌면 이 처리방침으로 알립니다.
- ${B.hosting||ask('호스팅 사업자')}: 쇼핑몰 시스템 운영 및 데이터 보관
- ${ask('결제대행(PG) 업체')}: 결제 처리
- ${ask('택배 업체')}: 상품 배송
- ${ask('문자·알림톡 발송 업체(쓰는 경우)')}: 주문·배송 알림 발송`,
`7. 개인정보의 국외 이전
회사는 정보주체의 개인정보를 국외로 이전하지 않습니다. ${ask('해외 서버나 해외 서비스를 쓰면 이전받는 자, 국가, 항목, 시기·방법, 보유 기간을 적습니다')}`,
`8. 정보주체와 법정대리인의 권리·의무 및 행사 방법
① 정보주체는 회사에 대해 언제든지 개인정보 열람, 정정, 삭제, 처리정지, 동의 철회를 요구할 수 있습니다.
② 권리 행사는 마이페이지의 회원정보 수정과 회원 탈퇴, 또는 고객센터와 개인정보 보호책임자에게 서면, 전화, 전자우편으로 할 수 있으며 회사는 지체 없이 조치합니다.
③ 권리 행사는 법정대리인이나 위임을 받은 사람 등 대리인을 통해서도 할 수 있습니다.`,
`9. 개인정보의 안전성 확보 조치
회사는 개인정보의 안전성 확보를 위해 다음 조치를 합니다.
- 관리적 조치: 내부관리계획 수립·시행, 개인정보 취급자 최소화 및 교육
- 기술적 조치: 접근 권한 관리, 비밀번호 암호화 저장, 보안 프로그램 설치 및 갱신, 접속 기록 보관
- 물리적 조치: 자료 보관 장소 접근 통제`,
`10. 개인정보 자동 수집 장치의 설치·운영 및 거부
① 회사는 이용 정보를 저장하고 불러오는 쿠키(cookie)를 사용합니다. 쿠키는 장바구니, 로그인 유지, 방문 분석에 쓰입니다.
② 이용자는 웹 브라우저 설정에서 쿠키 저장을 거부할 수 있습니다. 거부하면 로그인이 필요한 일부 서비스를 이용하기 어려울 수 있습니다.${d.pixel?'\n③ 회사는 맞춤형 광고를 위해 행태정보를 수집·이용합니다. '+ask('수집 항목, 수집 도구(예: Meta 픽셀), 보유 기간, 거부 방법'):'\n'+ask('광고 추적 도구(예: Meta 픽셀)를 쓰면 행태정보 수집·이용 내용과 거부 방법을 적습니다')}`,
`11. 개인정보 보호책임자 및 고충 처리 부서
- 개인정보 보호책임자: ${officer} (연락처 ${officerMail})
- 고충 처리 부서: 고객센터 (전화 ${F.phone}, 이메일 ${F.email})
정보주체는 개인정보 보호와 관련한 문의, 불만, 피해 구제 등을 위 연락처로 할 수 있으며 회사는 지체 없이 답변하고 처리합니다.`,
`12. 정보주체의 권익침해에 대한 구제 방법
개인정보 침해로 인한 구제를 받기 위하여 다음 기관에 분쟁 해결이나 상담을 신청할 수 있습니다.
- 개인정보분쟁조정위원회: 1833-6972 (www.kopico.go.kr)
- 개인정보침해신고센터: 118 (privacy.kisa.or.kr)
- 대검찰청: 1301 (www.spo.go.kr)
- 경찰청: 182 (ecrm.police.go.kr)`,
`13. 개인정보 처리방침의 변경
이 개인정보 처리방침은 ${F.date||ask('시행일')}부터 적용됩니다. 내용이 바뀌면 시행 7일 전부터 공지사항으로 알립니다.`
    ].join('\n\n');
  }
  const draft=(kind,d)=>kind==='privacy'?draftPrivacy(d):draftTerms(d);

  // Splits pasted legal text into headed sections: "제1조(목적)", "1. 처리 목적", "■ 항목", "부칙".
  function parse(text){
    const out=[];let cur={title:'',lines:[]};
    const src=String(text||'').replace(/\r/g,'');
    // Articles ("제1조") win when present, so numbered list items inside an article stay body text.
    const head=/^제\s*\d+\s*조/m.test(src)?/^(제\s*\d+\s*조.{0,60}|부\s*칙.{0,20})$/:/^(\d{1,2}\.\s+\S.{0,60}|■\s*\S.{0,60}|부\s*칙.{0,20})$/;
    for(const raw of src.split('\n')){
      const line=raw.trim();
      if(head.test(line)&&!/[.。]$/.test(line)){
        if(cur.title||cur.lines.some(Boolean))out.push(cur);
        cur={title:line.replace(/^■\s*/,''),lines:[]};
      }else cur.lines.push(line);
    }
    if(cur.title||cur.lines.some(Boolean))out.push(cur);
    return out;
  }

  // ---- render ----------------------------------------------------------------
  function render(route,ctx){
    const [page,sub]=String(route||'').split('/');
    if(!ids.includes(page))return null;
    const {esc,need,inPreview:pv}=ctx,P=ctx.data,I=P.info,M=P.member;
    const head=(title,lead)=>'<header class="pg-head"><h1>'+esc(title)+'</h1>'+(lead?'<p class="pg-lead">'+lead+'</p>':'')+'</header>';
    const href=id=>ctx.href?ctx.href(id):'#pg/'+id;
    const on=id=>P.on&&P.on[id];
    const para=t=>String(t||'').split(/\n{2,}/).map(x=>x.trim()).filter(Boolean).map(x=>'<p>'+esc(x).replace(/\n/g,'<br>')+'</p>').join('');

    if(page==='brand'){
      const B=ctx.brandInfo||{};
      const values=(I.values||[]).filter(v=>v.title||v.text);
      const store=B.address||B.hours;
      return {title:'브랜드 소개',html:'<div class="pg if if-brand">'+head('브랜드 소개')+
        '<section class="if-hero" aria-labelledby="if-hero-h"><h2 id="if-hero-h" class="if-claim">'+(B.headline?esc(B.headline):need('브랜드 한 줄 선언 (브랜드 탭 → 헤드라인)'))+'</h2>'+
          (B.introduction?'<p class="if-intro">'+esc(B.introduction)+'</p>':'')+'</section>'+
        (B.story||B.storyImage?'<section class="if-story" aria-label="브랜드 이야기">'+(B.storyImage?'<div class="if-story-img">'+ctx.image(B.storyImage,(B.name||'브랜드')+' 이야기 사진')+'</div>':'')+
          '<div class="if-story-text">'+(B.story?para(B.story):need('브랜드 이야기 (브랜드 탭 → 스토리)'))+'</div></section>':need('브랜드 이야기와 사진 (브랜드 탭 → 스토리)'))+
        '<section class="if-values" aria-labelledby="if-values-h"><h2 id="if-values-h" class="pg-h3">우리가 지키는 것</h2>'+
          (values.length?'<ol>'+values.map((v,i)=>'<li><span class="if-no" aria-hidden="true">'+String(i+1).padStart(2,'0')+'</span><div><h3>'+esc(v.title||'')+'</h3>'+(v.text?'<p>'+esc(v.text)+'</p>':'')+'</div></li>').join('')+'</ol>':
          need('브랜드 가치 3개 (페이지 탭 → 브랜드 · 법정 표기)'))+'</section>'+
        (store?'<section class="if-store" aria-labelledby="if-store-h"><h2 id="if-store-h" class="pg-h3">매장 안내</h2><dl>'+(B.address?'<div><dt>주소</dt><dd>'+esc(B.address)+'</dd></div>':'')+
          (B.hours?'<div><dt>운영 시간</dt><dd>'+esc(B.hours).replace(/\n/g,'<br>')+'</dd></div>':'')+'</dl></section>':'')+
        (on('shop')?'<p class="if-cta"><a class="btn" href="'+href('shop')+'">상품 보러 가기</a></p>':'')+'</div>'};
    }

    if(page==='guide'){
      const S=P.shop,pays=Object.keys(PAY).filter(k=>M.pay[k]);
      const parts=[];
      parts.push(['order','주문','<ol class="if-steps">'+['상품 고르기','장바구니에 담거나 바로 구매','로그인 또는 비회원 주문','주문서 작성','결제','주문 완료 · 주문번호 확인'].map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>'+
        '<p>비회원 주문은 주문자 이름, 주문번호, 주문 비밀번호로 조회합니다.'+(on('login')?' <a href="'+href('login')+'">주문 조회</a>':'')+'</p>']);
      parts.push(['pay','결제',(pays.length?'<p>'+pays.map(k=>esc(PAY[k])).join(', ')+'로 결제할 수 있습니다.</p>':need('결제 수단 (페이지 탭 → 회원 · 주문)'))+
        (M.pay.bank?'<ul><li>무통장 입금은 주문일부터 '+M.bankDays+'일 안에 입금해야 하며, 기한이 지나면 주문이 자동으로 취소됩니다.</li><li>주문서에 적은 입금자명과 실제 입금자명이 같아야 확인이 빠릅니다.</li>'+
          (M.bankInfo?'<li>입금 계좌: '+esc(M.bankInfo)+'</li>':'<li>'+need('무통장 입금 계좌')+'</li>')+'</ul>':'')]);
      const fee=S.shipFee?'배송비 '+won(S.shipFee)+(S.freeOver?' · '+won(S.freeOver)+' 이상 구매 시 무료':''):S.freeOver?won(S.freeOver)+' 이상 구매 시 무료배송':'';
      parts.push(['ship','배송',(fee?'<p class="if-key">'+esc(fee)+'</p>':need('배송비와 무료배송 기준 (페이지 탭 → 상품 진열)'))+(ctx.shipping?para(ctx.shipping):need('배송 방법·기간 안내 (브랜드 탭 → 배송 안내)'))]);
      parts.push(['return','교환·반품',
        '<p class="if-key">상품을 받은 날부터 7일 안에 신청할 수 있습니다.</p>'+
        '<p>상품이 표시·광고 내용과 다르거나 계약과 다르게 이행된 경우에는 받은 날부터 3개월 안, 그 사실을 안 날부터 30일 안에 신청할 수 있습니다.</p>'+
        '<h3 class="if-h4">비용</h3><ul><li>단순 변심: 반품 '+(M.returnFee?'편도 '+won(M.returnFee):need('반품 배송비'))+', 교환 '+(M.exchangeFee?'왕복 '+won(M.exchangeFee):need('교환 배송비'))+'을 고객이 부담합니다.</li><li>상품 불량·오배송: 쇼핑몰이 부담합니다.</li></ul>'+
        '<h3 class="if-h4">교환·반품이 어려운 경우</h3><ul><li>고객의 책임으로 상품이 훼손된 경우(내용 확인을 위해 포장을 연 경우는 제외)</li><li>사용하거나 일부 소비해 상품 가치가 크게 줄어든 경우</li><li>시간이 지나 다시 팔기 어려울 만큼 상품 가치가 줄어든 경우</li><li>복제할 수 있는 상품의 포장을 훼손한 경우</li></ul>'+
        '<h3 class="if-h4">보낼 곳</h3>'+(M.returnAddr?'<p>'+esc(M.returnAddr)+'</p>':need('반품 받을 주소 (페이지 탭 → 회원 · 주문)'))+
        '<p>'+(on('orders')?'<a href="'+href('orders')+'">주문 내역에서 신청하기</a>':'')+(on('inquiry')?(on('orders')?' · ':'')+'<a href="'+href('inquiry')+'">1:1 문의</a>':'')+'</p>']);
      parts.push(['refund','환불','<ul><li>반품 상품을 받은 날부터 3영업일 안에 환불합니다.</li><li>카드 결제는 승인을 취소하며, 카드사 사정에 따라 실제 반영까지 며칠 더 걸릴 수 있습니다.</li>'+
        (M.pay.bank?'<li>무통장 입금은 고객이 알려 준 환불 계좌로 돌려 드립니다.</li>':'')+'</ul>']);
      if(P.benefits.points)parts.push(['point','적립금',para(P.benefits.points)]);
      return {title:'이용 안내',html:'<div class="pg if if-guide">'+head('이용 안내','주문부터 환불까지 쇼핑몰 이용 방법입니다.')+
        '<nav class="if-jump" aria-label="이용 안내 바로가기"><ul>'+parts.map(([id,t])=>'<li>'+(ctx.static?'<a href="#if-'+id+'">'+esc(t)+'</a>':'<button type="button" data-if-jump="if-'+id+'">'+esc(t)+'</button>')+'</li>').join('')+'</ul></nav>'+
        parts.map(([id,t,body])=>'<section class="if-part" aria-labelledby="if-'+id+'"><h2 id="if-'+id+'" class="pg-h3" tabindex="-1">'+esc(t)+'</h2>'+body+'</section>').join('')+'</div>'};
    }

    // terms / privacy
    const doc=I[page],title=page==='terms'?'이용약관':'개인정보 처리방침';
    const parts=parse(doc.text);
    const intro=parts.length&&!parts[0].title?parts.shift():null;
    const other=page==='terms'?['privacy','개인정보 처리방침']:['terms','이용약관'];
    const banner=pv&&doc.text&&!doc.reviewed?'<p class="need if-review" role="note">[검토 필요] 쇼핑몰 설정으로 만든 초안입니다. 법률 검토를 마친 뒤 페이지 탭에서 "법률 검토 완료"를 체크하세요. [확인 필요] 표시가 남은 곳을 먼저 채우세요.</p>':'';
    return {title,html:'<div class="pg if if-doc">'+head(title,doc.date?'시행일 '+esc(dot(doc.date)):'')+banner+
      (!doc.text?need(title+' 본문 (페이지 탭 → 브랜드 · 법정 표기 → 초안 채우기)'):
        (intro?'<div class="if-doc-intro">'+para(intro.lines.join('\n'))+'</div>':'')+
        (parts.length>2?'<nav class="if-toc" aria-label="'+esc(title)+' 목차"><details data-if-toc><summary>목차 <span class="if-count">'+parts.length+'</span></summary><ol>'+parts.map((s,i)=>'<li><button type="button" data-if-jump="if-s'+i+'">'+esc(s.title)+'</button></li>').join('')+'</ol></details></nav>':'')+
        parts.map((s,i)=>'<section class="if-sec"><h2 id="if-s'+i+'" tabindex="-1">'+esc(s.title)+'</h2>'+para(s.lines.join('\n'))+'</section>').join(''))+
      (on(other[0])?'<p class="if-other"><a href="'+href(other[0])+'">'+esc(other[1])+' 보기</a></p>':'')+'</div>'};
  }

  function mount(el){
    const toc=el.querySelector('[data-if-toc]');
    if(toc&&matchMedia('(min-width:1024px)').matches)toc.open=true;
    el.addEventListener('click',event=>{
      const b=event.target.closest('[data-if-jump]');
      if(!b)return;
      const t=el.querySelector('#'+CSS.escape(b.dataset.ifJump));
      if(t){t.focus({preventScroll:true});const far=Math.abs(t.getBoundingClientRect().top)>innerHeight*2;t.scrollIntoView({behavior:far||matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});}
    });
  }

  // Footer business block: structured fields first, the old free-text field as a fallback.
  function footerBiz(biz,cs,esc){
    const B=biz||{},C=cs||{};
    if(!['name','ceo','regNo','mailNo','addr','officer','hosting'].some(k=>B[k]))return '';
    const items=[['상호',B.name],['대표',B.ceo],['사업자등록번호',B.regNo],['통신판매업 신고',B.mailNo],['주소',B.addr],['고객센터',C.phone],['이메일',C.email],['개인정보 보호책임자',B.officer],['호스팅 제공',B.hosting]].filter(([,v])=>v);
    if(!items.length)return '';
    const link=ftc(B.regNo);
    return '<p class="biz">'+items.map(([k,v])=>'<span>'+esc(k)+' '+esc(v)+(k==='사업자등록번호'&&link?' <a href="'+link+'" target="_blank" rel="noopener">사업자정보확인</a>':'')+'</span>').join('')+'</p>';
  }
  const BIZ_NEEDED=[['name','상호'],['ceo','대표자'],['regNo','사업자등록번호'],['mailNo','통신판매업 신고번호'],['addr','사업장 주소'],['officer','개인정보 보호책임자']];

  const css=`
.if .pg-lead{color:var(--muted)}
.if section{margin-top:40px}
.if .if-hero{margin-top:8px}
.if .if-claim{font-size:clamp(1.5rem,5vw,2.25rem);line-height:1.3;margin:0;max-width:22em}
.if .if-intro{margin:16px 0 0;color:var(--muted);max-width:40em;line-height:1.7}
.if-story{display:grid;gap:24px}
.if-story-img img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:var(--rMd)}
.if .if-story-text p{margin:0 0 14px;line-height:1.8;max-width:40em}
.if-values ol{list-style:none;margin:16px 0 0;padding:0;display:grid;gap:0}
.if-values li{display:flex;gap:16px;padding:20px 0;border-top:1px solid var(--line)}
.if-values li:last-child{border-bottom:1px solid var(--line)}
.if-no{font-size:1.5rem;font-weight:700;color:var(--accent);min-width:2.2em;line-height:1.2}
.if-values h3{margin:0;font-size:1.0625rem}
.if .if-values p{margin:6px 0 0;color:var(--muted);line-height:1.7}
.if-store dl{margin:12px 0 0;display:grid;gap:10px}
.if-store dl div{display:grid;grid-template-columns:5.5em 1fr;gap:8px}
.if-store dt{color:var(--muted)}.if-store dd{margin:0}
.if .if-cta{margin-top:40px}
.if-jump{position:sticky;top:0;z-index:2;background:var(--surface);margin:8px -16px 0;padding:8px 16px;border-bottom:1px solid var(--line)}
.if-jump ul{list-style:none;margin:0;padding:0;display:flex;gap:8px;overflow-x:auto;scrollbar-width:none}
.if-jump button,.if-jump a,.if-toc button{display:inline-flex;align-items:center;text-decoration:none;font:inherit;color:inherit;background:none;border:1px solid var(--line);border-radius:999px;min-height:44px;padding:0 16px;white-space:nowrap;cursor:pointer}
.if-jump button:hover,.if-toc button:hover{border-color:var(--ink)}
.if-part{scroll-margin-top:72px}
.if .if-key{font-weight:700;margin:0 0 10px}
.if .if-part p{margin:0 0 10px;line-height:1.7}
.if .if-part ul{margin:0 0 12px;padding-left:1.2em;line-height:1.7;list-style:disc}
.if .if-part ul li{margin:2px 0}
.if a:not(.btn){color:var(--ink);text-decoration:underline;text-underline-offset:3px}
.if .if-part p a,.if .if-other a{display:inline-flex;align-items:center;min-height:44px}
.if .if-h4{font-size:.9375rem;margin:18px 0 6px}
.if-steps{margin:0 0 12px;padding:0;list-style:none;counter-reset:s;display:grid;gap:8px}
.if-steps li{counter-increment:s;display:flex;gap:10px;align-items:center}
.if-steps li::before{content:counter(s);display:inline-grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--wash);font-weight:700;font-size:.875rem;flex:none}
.if .if-review{margin:16px 0}
.if-doc .if-doc-intro p{color:var(--muted);line-height:1.75;margin:0 0 10px}
.if-toc{margin-top:24px;border:1px solid var(--line);border-radius:var(--rMd)}
.if-toc summary{display:flex;align-items:center;gap:8px;min-height:48px;padding:0 16px;font-weight:700;cursor:pointer}
.if-count{color:var(--muted);font-weight:400}
.if-toc ol{list-style:none;margin:0;padding:0 16px 16px;display:flex;flex-wrap:wrap;gap:8px}
.if-toc button{border-radius:var(--rSm);text-align:left;white-space:normal}
.if-sec{margin-top:28px;max-width:46em}
.if-sec h2{font-size:1.0625rem;margin:0 0 8px;scroll-margin-top:16px}
.if .if-sec p{margin:0 0 10px;line-height:1.8;font-size:.9375rem}
.if .if-other{margin-top:40px}
@media(min-width:768px){
  .if-story{grid-template-columns:1fr 1fr;align-items:center}
  .if-values ol{grid-template-columns:repeat(3,1fr);gap:24px}
  .if-values li{flex-direction:column;border-bottom:1px solid var(--line)}
  .if-jump{margin:8px 0 0;padding:8px 0}
}
`;
  return {ids,PAY,SOCIAL,render,mount,css,draft,parse,footerBiz,ftc,BIZ_NEEDED};
}
if(typeof module!=='undefined'&&module.exports)module.exports=StudioInfoKit;
else{globalThis.StudioInfoKit=StudioInfoKit;globalThis.StudioInfo=StudioInfoKit();}

"""Build the industry sample projects (samples/<industry>.js) from CC0 photos.

Usage: python tools/industry_samples.py <photo cache folder> [industry ...]
With industry names, only those samples are rebuilt and their photos are added to CREDITS.md.

Photos are CC0 images from StockSnap, found through the Openverse API. Each one is
downloaded into the cache folder once (file name = the CDN file name), resized and
embedded as WebP. samples/CREDITS.md lists every source page and photographer.
Product names, brands, prices and copy are made up for the demo.
"""
import base64, io, json, sys, urllib.request, urllib.parse
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
CACHE = Path(sys.argv[1]).resolve()
CDN = 'https://cdn.stocksnap.io/img-thumbs/960w/'

# file name on the CDN, photographer, StockSnap title
PHOTOS = {
    'OC8WX0E0X3': ('Ali Inay', 'Breakfast Food'), '0B8C49A779': ('elizabeth lies', 'Farm Fields'),
    'B1044B7527': ('elizabeth lies', 'Granola Oatmeal'), '97LJAKWL36': ('Krzysztof Puszczyński', 'Honey Jars'),
    'DAGKLM3VK1': ('Skitter Photo', 'Coffee Beans'), 'RV2WZOWKSO': ('Markus Spiske', 'Strawberry Fruit'),
    '0ZS74TCOME': ('Andrew E Weber', 'Tea Cup'), '8Y19AAOHHJ': ('Roberta Sorge', 'Fruit Olive'),
    'PAUNN1ZOQL': ('PICSELI', 'Chocolatechip Cookies'), '5QBOVTXGES': ('Pamela Webb', 'Cookies Dessert'),
    'ZN97ZIF3ZU': ('Hannah Morgan', 'Fashion Clothes'), 'OIVWGYI0H5': ('Jason Briscoe', 'Interior Design'),
    'BD2F94946C': ('Jay Mantri', 'Clothes Shirts'), '381E9A13D0': ('Daria Nepriakhina', 'Plaid Shirt'),
    'VAJQVU6TXL': ('Daria Nepriakhina', 'People Woman'), 'JMGEUCEUJY': ('Ylanite Koppens', 'Sunglasses Jeans'),
    'Y4IBN1USSQ': ('Snufkin', 'Leather Purse'), '1U68PK9DJ0': ('Kasia Serbin', 'Clothes Sneakers'),
    'R27ZN6PJ4S': ('Alex Blăjan', 'Straw Hat'), 'IO0UJ7FYCA': ('Olu Eletu', 'Bluesky Boots'),
    'BI0P6D3WL9': ('Dan Gold', 'Living Room'), 'UO4VC2M9HP': ('Quino Al', 'Crafts Hobby'),
    'NVKXLIKJ25': ('FreePhotos', 'Coffee Mug'), 'OVEFAJUOXU': ('Christian Mackie', 'Candle Decoration'),
    'Y2B2ZAQ18F': ('Rodion Kutsaev', 'Daisies Daisy'), '1ILTCEU3TP': ('The World is a Stage', 'Tomatoes Plate'),
    'SWDR6XR7YS': ('Barn Images', 'Ceramics Pottery'), 'W8LJ1IW97U': ('Freestocks.org', 'Coffee Mug'),
    'CTKGR7O9UB': ('Matt Bango', 'Kitchen Cabinet'), 'LQZSN13S95': ('Kelly Sikkema', 'Blanket Scarf'),
    'LN6R5UCTUE': ('Markus Spiske', 'Office Work'), '42H3JH8QI5': ('energepic.com', 'Office Work'),
    'DJFEUF4EV6': ('Matthew Henry', 'Bluetooth Black'), '6YKX7ISVPN': ('Matthew Henry', 'Blue Bluetooth'),
    'DTPML21WLD': ('Piotr Lohunko', 'Headphones Earbuds'), 'WM2HLLDW0K': ('Álvaro Bernal', 'Headphones Audio'),
    'FFPJ3S8U5Y': ('Jarosław Puszczyński', 'Keyboard Computer'), 'IKTONP88LJ': ('Markus Spiske', 'Plugs Sockets'),
    'SVHF6MUWVZ': ('Krzysztof Puszczyński', 'Glass Water'), '04E3HNGAKH': ('Jorge Garcia', 'Tea Hot'),
    'SVKP65LN31': ('Daria Nepriakhina', 'Oranges Fruits'), 'BWSN1KKYV0': ('Jay Mantri', 'Oranges Fruits'),
    'UASWOBMBJ0': ('Marina Pershina', 'Tea Herbaltea'), 'F7TE35CV6D': ('Andrew Pons', 'Oatmeal Blueberries'),
    'KQK5TLH6E1': ('Krzysztof Puszczyński', 'Walnuts Nuts'),
}

# Health functional food sample: function text is copied only where it was checked against the MFDS
# vitamin wording (2026-12-15); review numbers, makers and raw-material amounts stay empty on purpose.
HF_CAUTION = '특정 질환이 있거나 알레르기 체질인 경우 섭취 전 전문가와 상담하십시오. 이상사례 발생 시 섭취를 중단하고 전문가와 상담하십시오.'
HF_STORE = '직사광선과 고온다습한 곳을 피해 서늘한 곳에 보관하십시오.'

SIZE_TOP = 'S   어깨 44 · 가슴 52 · 총장 72\nM   어깨 46 · 가슴 55 · 총장 74\nL   어깨 48 · 가슴 58 · 총장 76\nXL  어깨 50 · 가슴 61 · 총장 78\n(단위 cm, 재는 방법에 따라 1–2 cm 차이가 날 수 있습니다.)'

SAMPLES = {
 'food': dict(
  brand='볕들 식탁', template='subscribe', hero='OC8WX0E0X3', storyImage='0B8C49A779',
  headline='아침 식탁에 올릴\n좋은 재료', introduction='곡물과 꿀, 원두와 차를 작은 단위로 담아 필요한 주기에 맞춰 보내 드립니다.',
  story='계절마다 산지를 다시 고르고, 한 번에 많이 만들지 않습니다.\n\n작게 나눠 담아 개봉 후에도 신선할 때 다 먹을 수 있는 양으로 보냅니다.',
  cycles='1주, 2주, 4주', subscribeDiscount=5, subscribeNote='다음 배송 3일 전까지 마이페이지에서 주기 변경, 건너뛰기, 해지를 할 수 있습니다. (시연용 문구)',
  products=[
   dict(name='오트 그래놀라', category='곡물', volume='500 g', price=12900, image='B1044B7527',
        description='귀리와 아몬드를 꿀로 버무려 낮은 온도에서 천천히 구웠습니다.', ingredients='귀리, 아몬드, 꿀, 해바라기씨', texture='바삭하고 과하게 달지 않습니다.',
        application='우유나 요거트 200 mL에 40 g을 곁들여 드세요. 개봉 후에는 밀봉해 2주 안에 드시는 것이 좋습니다.',
        origin='귀리(국산), 아몬드(미국산), 꿀(국산)', shelfLife='제조일로부터 6개월', storage='직사광선을 피해 서늘한 곳에 보관',
        allergen='아몬드 함유. 같은 시설에서 땅콩, 대두, 우유를 사용합니다.'),
   dict(name='아카시아 꿀', category='꿀 · 잼', volume='600 g', price=28000, image='97LJAKWL36',
        description='맑고 은은한 향의 아카시아 꿀입니다.', ingredients='아카시아 꿀 100%', application='낮은 온도에서 굳을 수 있습니다. 따뜻한 물에 병째 중탕하면 다시 풀립니다.',
        origin='아카시아 꿀(국산)', shelfLife='제조일로부터 2년', storage='실온 보관, 냉장 보관하지 마세요', allergen='해당 없음'),
   dict(name='싱글 오리진 원두', category='커피 · 차', volume='200 g', price=16000, image='DAGKLM3VK1', opt1='분쇄', opt1Values='홀빈, 핸드드립, 에스프레소',
        description='주문을 받은 뒤 로스팅해 일주일 안에 보내 드립니다.', ingredients='아라비카 원두 100%', texture='견과류와 다크초콜릿의 단맛, 산미는 낮습니다.',
        application='원두 15 g에 물 230 mL를 권합니다.', origin='커피원두(에티오피아산)', shelfLife='로스팅일로부터 6개월', storage='밀봉해 서늘한 곳에 보관', allergen='해당 없음'),
   dict(name='딸기잼', category='꿀 · 잼', volume='300 g', price=9800, image='RV2WZOWKSO',
        description='딸기 과육을 크게 남겨 졸였습니다.', ingredients='딸기, 설탕, 레몬즙', origin='딸기(국산), 레몬즙(이탈리아산)', shelfLife='제조일로부터 1년',
        storage='개봉 후 냉장 보관하고 한 달 안에 드세요', allergen='해당 없음'),
   dict(name='녹차 티백', category='커피 · 차', volume='20개입', price=11000, image='0ZS74TCOME',
        description='첫물 찻잎으로 만든 녹차입니다.', ingredients='녹차 잎 100%', application='80℃ 물 200 mL에 2분 우려 드세요.',
        origin='녹차(국산)', shelfLife='제조일로부터 2년', storage='습기를 피해 보관', allergen='해당 없음'),
   dict(name='엑스트라버진 올리브오일', category='오일', volume='500 mL', price=24000, image='8Y19AAOHHJ',
        description='샐러드와 빵에 그대로 곁들이기 좋은 첫 압착 오일입니다.', ingredients='올리브유 100%', origin='올리브유(스페인산)', shelfLife='제조일로부터 2년',
        storage='빛을 피해 실온 보관', allergen='해당 없음'),
   dict(name='초코칩 쿠키', category='간식', volume='6개입', price=8500, image='PAUNN1ZOQL', soldOut=True,
        description='버터와 다크초콜릿칩을 넣어 매일 소량 굽습니다.', ingredients='밀가루, 버터, 설탕, 다크초콜릿, 달걀', origin='밀가루(미국산), 버터(뉴질랜드산)',
        shelfLife='제조일로부터 10일', storage='실온 보관', allergen='밀, 우유, 달걀, 대두 함유'),
   dict(name='수제 쿠키 선물 상자', category='간식', volume='12개입', price=32000, listPrice=36000, image='5QBOVTXGES',
        benefit='리본 포장과 메시지 카드가 함께 갑니다.', description='쿠키 세 가지를 네 개씩 담았습니다.', ingredients='밀가루, 버터, 설탕, 귀리, 다크초콜릿, 달걀',
        origin='밀가루(미국산), 버터(뉴질랜드산)', shelfLife='제조일로부터 10일', storage='실온 보관', allergen='밀, 우유, 달걀, 대두 함유'),
  ]),
 'fashion': dict(
  brand='오르솔', template='lookbook', hero='ZN97ZIF3ZU', storyImage='OIVWGYI0H5',
  headline='오래 입는 기본', introduction='매일 손이 가는 셔츠와 니트, 오래 신을 신발을 계절마다 조금씩 만듭니다.',
  story='한 시즌에 몇 가지만 만들고, 잘 팔린 옷은 다음 해에도 같은 원단으로 다시 만듭니다.\n\n세탁과 수선 방법을 상세 화면에 함께 적어 둡니다.',
  eventStart='2026-12-18', eventEnd='2026-12-31', coupon='겨울 기획전 10% 쿠폰 · 시연용',
  products=[
   dict(name='스트라이프 옥스퍼드 셔츠', category='셔츠', volume='레귤러 핏', price=59000, image='BD2F94946C', opt1='사이즈', opt1Values='S, M, L, XL', opt2='색상', opt2Values='블루 스트라이프, 화이트',
        description='두툼한 옥스퍼드 원단이라 한 장으로 입어도 비치지 않습니다.', ingredients='면 100% 옥스퍼드', texture='어깨선이 자연스럽게 떨어지는 레귤러 핏입니다.',
        application='30℃ 이하 물에 뒤집어 세탁하고 그늘에 말리세요.', routine='면바지나 생지 데님과 잘 어울립니다.',
        material='면 100%', care='30℃ 이하 단독 세탁, 건조기 사용 금지', sizeGuide=SIZE_TOP),
   dict(name='체크 플란넬 셔츠', category='셔츠', volume='오버 핏', price=49000, listPrice=65000, image='381E9A13D0', opt1='사이즈', opt1Values='S, M, L, XL',
        description='기모를 살짝 올린 플란넬이라 가을부터 초봄까지 입습니다.', ingredients='면 100% 플란넬', texture='품이 넉넉한 오버 핏입니다.',
        material='면 100%', care='30℃ 이하 단독 세탁, 건조기 사용 금지', sizeGuide=SIZE_TOP),
   dict(name='하프넥 울 니트', category='니트', volume='레귤러 핏', price=79000, image='VAJQVU6TXL', opt1='사이즈', opt1Values='S, M, L', opt2='색상', opt2Values='오트밀, 아이보리',
        description='목을 반쯤 감싸는 하프넥 니트입니다.', ingredients='울 70%, 나일론 30%', texture='까슬거림이 적고 가볍습니다.', application='울 전용 세제로 손세탁하고 뉘어서 말리세요.',
        material='울 70%, 나일론 30%', care='드라이클리닝 또는 울 손세탁', sizeGuide=SIZE_TOP),
   dict(name='스트라이프 반팔 티셔츠', category='티셔츠', volume='레귤러 핏', price=29000, listPrice=35000, image='JMGEUCEUJY', opt1='사이즈', opt1Values='S, M, L, XL',
        description='목이 쉽게 늘어나지 않도록 바인딩을 두 번 박았습니다.', ingredients='면 100% 싱글 저지', material='면 100%', care='30℃ 이하 세탁', sizeGuide=SIZE_TOP),
   dict(name='레더 숄더백', category='가방', volume='가로 30 × 세로 24 × 폭 9 cm', price=129000, image='Y4IBN1USSQ', opt1='색상', opt1Values='브라운, 블랙',
        description='노트북 13인치까지 들어가는 숄더백입니다.', ingredients='소가죽, 면 안감', application='물에 젖으면 마른 천으로 눌러 닦고 그늘에 말리세요.',
        material='겉감 소가죽 100%, 안감 면 100%', care='가죽 전용 크림으로 관리'),
   dict(name='캔버스 스니커즈', category='신발', volume='굽 높이 3 cm', price=69000, image='1U68PK9DJ0', opt1='사이즈', opt1Values='230, 240, 250, 260, 270, 280',
        description='두꺼운 캔버스와 고무 밑창으로 만든 기본 스니커즈입니다.', ingredients='캔버스, 고무 밑창', texture='정사이즈를 권합니다. 발볼이 넓으면 한 치수 크게 고르세요.',
        material='갑피 면 캔버스, 밑창 고무', care='중성세제로 손세탁', sizeGuide='230–280 mm, 10 mm 단위로 만듭니다. 발 길이에 맞춰 고르세요.'),
   dict(name='라피아 햇', category='모자', volume='머리둘레 57 cm', price=39000, image='R27ZN6PJ4S', soldOut=True,
        description='챙이 넓은 라피아 모자입니다.', material='라피아 100%', care='물세탁 불가, 모양을 잡아 보관'),
   dict(name='레이스업 워커 부츠', category='신발', volume='굽 높이 4 cm', price=149000, listPrice=179000, image='IO0UJ7FYCA', opt1='사이즈', opt1Values='230, 240, 250, 260, 270, 280',
        description='발목을 단단히 잡아 주는 워커 부츠입니다.', ingredients='누벅 가죽, 고무 밑창', material='갑피 소가죽(누벅), 밑창 고무', care='방수 스프레이 사용 권장'),
  ]),
 'living': dict(
  brand='결그릇', template='editorial', hero='BI0P6D3WL9', storyImage='UO4VC2M9HP',
  headline='매일 쓰는 물건을\n조금 더 오래', introduction='손에 익는 그릇과 컵, 방의 온도를 바꾸는 패브릭과 캔들을 고릅니다.',
  story='그릇은 작은 공방에서 한 번에 수십 개씩만 굽습니다. 그래서 같은 그릇도 유약이 흐른 자리가 조금씩 다릅니다.\n\n처음 쓰기 전에 쌀뜨물에 한 번 끓이면 오래 깨끗하게 쓸 수 있습니다.',
  giftNote='모든 상품은 선물 상자에 담아 보내며, 주문서에 메시지를 적으면 카드로 함께 넣어 드립니다. (시연용 문구)',
  products=[
   dict(name='레드 컵 앤 소서', category='컵', volume='220 mL', price=22000, image='NVKXLIKJ25', opt1='색상', opt1Values='레드, 아이보리',
        description='손잡이가 넓어 손가락 두 개가 편하게 들어갑니다.', ingredients='석기, 무연 유약', application='식기세척기와 전자레인지에 쓸 수 있습니다.',
        material='석기', dimension='지름 8 × 높이 7.5 cm, 소서 지름 14 cm', care='식기세척기 사용 가능, 오븐 사용 불가'),
   dict(name='소이 캔들', category='캔들', volume='200 g', price=26000, image='OVEFAJUOXU', opt1='향', opt1Values='우디, 시트러스, 무향',
        description='처음 켤 때 표면 전체가 녹을 때까지 두세 시간 켜 두세요.', ingredients='소이 왁스, 면 심지', application='심지를 5 mm로 잘라 쓰면 그을음이 적습니다.',
        material='소이 왁스, 유리 용기', dimension='지름 8 × 높이 9 cm', care='한 번에 4시간 넘게 켜지 마세요'),
   dict(name='유리 화병', category='화병', volume='높이 18 cm', price=32000, image='Y2B2ZAQ18F',
        description='꽃 몇 송이만 꽂아도 모양이 잡히는 좁은 입구의 화병입니다.', material='소다석회 유리', dimension='지름 10 × 높이 18 cm', care='부드러운 솔로 손세척'),
   dict(name='블루 패턴 접시', category='식기', volume='지름 26 cm', price=28000, image='1ILTCEU3TP',
        description='손으로 그린 패턴이라 한 장씩 무늬가 조금 다릅니다.', material='도자기', dimension='지름 26 × 높이 2.5 cm', care='식기세척기 사용 가능'),
   dict(name='화이트 볼 4종', category='식기', volume='지름 10–16 cm', price=54000, listPrice=62000, image='SWDR6XR7YS',
        benefit='낱개로 살 때보다 8,000원 적게 듭니다.', description='국, 밥, 샐러드, 디저트에 쓰는 크기 네 가지를 담았습니다.', material='석기', dimension='지름 10, 12, 14, 16 cm',
        care='식기세척기와 전자레인지 사용 가능'),
   dict(name='원목 서빙 트레이', category='트레이', volume='42 × 28 cm', price=38000, image='W8LJ1IW97U',
        description='손잡이를 파낸 원목 트레이입니다.', material='고무나무 원목, 식물성 오일 마감', dimension='가로 42 × 세로 28 × 높이 5 cm', care='물에 담가 두지 말고 바로 닦아 말리세요'),
   dict(name='화이트 머그 2P', category='컵', volume='350 mL', price=30000, image='CTKGR7O9UB',
        description='매일 쓰기 좋은 기본 머그 두 개입니다.', material='도자기', dimension='지름 8.5 × 높이 9.5 cm', care='식기세척기와 전자레인지 사용 가능'),
   dict(name='니트 블랭킷', category='패브릭', volume='130 × 170 cm', price=69000, image='LQZSN13S95', opt1='색상', opt1Values='그린, 그레이',
        description='소파와 침대 어디에 둬도 어울리는 굵은 짜임의 블랭킷입니다.', material='아크릴 70%, 울 30%', dimension='130 × 170 cm, 1.2 kg', care='울 코스로 단독 세탁'),
  ]),
 'tech': dict(
  brand='펄스노트', template='spec', hero='LN6R5UCTUE', storyImage='42H3JH8QI5',
  headline='책상 위 소리와 충전,\n사양으로 비교하세요', introduction='스피커, 이어폰, 헤드폰, 키보드와 충전기의 사양과 가격을 한 표에서 비교하고 고릅니다.',
  story='모든 제품은 실제 책상에서 2주 이상 써 본 뒤 상세 화면의 사용 환경과 구성품을 적습니다.',
  products=[
   dict(name='포터블 블루투스 스피커', category='스피커', volume='출력 10 W', price=89000, image='DJFEUF4EV6', opt1='색상', opt1Values='블랙, 화이트',
        description='책상과 주방에 두기 좋은 크기의 스피커입니다.', ingredients='블루투스 5.3, 재생 12시간, 생활방수', texture='10평 이하 방에 알맞습니다.',
        application='전원 버튼을 3초 누르면 페어링 모드가 됩니다.', routine='본체, USB-C 케이블, 설명서',
        model='PN-S10', dimension='16 × 6 × 5 cm, 380 g', released='2026-10'),
   dict(name='방수 샤워 스피커', category='스피커', volume='출력 3 W', price=29000, image='6YKX7ISVPN', opt1='색상', opt1Values='블루, 핑크',
        description='흡착판으로 욕실 벽에 붙여 쓰는 작은 스피커입니다.', ingredients='블루투스 5.0, 재생 6시간, IPX7', routine='본체, 충전 케이블',
        model='PN-W3', dimension='지름 9 × 두께 5 cm, 160 g', released='2026-06'),
   dict(name='유선 이어폰', category='이어폰', volume='USB-C', price=15000, image='DTPML21WLD',
        description='충전 없이 바로 꽂아 쓰는 이어폰입니다.', ingredients='USB-C 단자, 마이크와 볼륨 버튼', routine='본체',
        model='PN-E1', dimension='케이블 1.2 m, 14 g', released='2026-03'),
   dict(name='오버이어 헤드폰', category='헤드폰', volume='블루투스 · 유선', price=159000, listPrice=189000, image='WM2HLLDW0K',
        description='귀 전체를 덮는 헤드폰으로 장시간 써도 귀가 덜 아픕니다.', ingredients='블루투스 5.3, 노이즈 캔슬링, 재생 30시간', routine='본체, 3.5 mm 케이블, 파우치',
        model='PN-H30', dimension='접었을 때 18 × 16 cm, 260 g', released='2026-09'),
   dict(name='저소음 키보드', category='키보드', volume='텐키리스', price=79000, image='FFPJ3S8U5Y', opt1='배열', opt1Values='한글, 영문',
        description='타건음이 작은 저소음 스위치를 쓴 텐키리스 키보드입니다.', ingredients='유무선 겸용, 87키, 저소음 스위치', routine='본체, USB-C 케이블, 수신기',
        model='PN-K87', dimension='36 × 13 × 3.5 cm, 680 g', released='2026-08'),
   dict(name='USB-C 고속 충전기', category='충전기', volume='출력 45 W', price=25000, image='IKTONP88LJ',
        description='노트북과 휴대폰을 한 번에 충전하는 2포트 충전기입니다.', ingredients='USB-C 2포트, 최대 45 W', routine='본체',
        model='PN-C45', dimension='5 × 5 × 3 cm, 90 g', released='2026-05'),
  ]),
}
SAMPLES['health'] = dict(
  brand='나날온', template='subscribe', hero='SVHF6MUWVZ', storyImage='04E3HNGAKH',
  headline='하루 한 정,\n가볍게 챙기는 기본', introduction='꼭 필요한 영양소를 하루 한 정에 담고, 정한 주기에 맞춰 보내 드립니다.',
  story='성분을 늘리기보다 매일 빠뜨리지 않는 쪽을 먼저 생각했습니다.\n\n알약 크기를 줄이고, 한 달 단위로 나눠 담았습니다.',
  cycles='4주, 8주, 12주', subscribeDiscount=10, subscribeNote='다음 배송 3일 전까지 마이페이지에서 주기 변경, 건너뛰기, 해지를 할 수 있습니다. (시연용 문구)',
  products=[
   dict(name='데일리 비타민C 500', category='비타민', volume='60정 (60일분)', price=15900, image='SVKP65LN31', foodType='hf',
        description='비타민C 500 mg을 한 정에 담았습니다. 신맛이 적은 정제라 물과 함께 삼키기 쉽습니다.', application='아침 식사 뒤 물 한 잔과 함께 한 정 섭취하세요.',
        function='결합조직 형성과 기능유지에 필요\n철의 흡수에 필요\n유해산소로부터 세포를 보호하는데 필요', intake='1일 1회, 1회 1정을 물과 함께 섭취하십시오.',
        hfCaution=HF_CAUTION, nutrition='1일 섭취량(1정) 당 비타민C 500 mg (500%)', packUnit='48 g (800 mg × 60정)', shelfLife='제조일로부터 24개월',
        storage=HF_STORE, safety='어린이의 손이 닿지 않는 곳에 보관하십시오.', gmo='해당 없음'),
   dict(name='데일리 비타민D 25', category='비타민', volume='90정 (90일분)', price=13900, image='BWSN1KKYV0', foodType='hf',
        description='비타민D 25 μg을 작은 연질캡슐 한 알에 담았습니다.', application='식사 뒤 물과 함께 한 알 섭취하세요.',
        function='칼슘과 인이 흡수되고 이용되는데 필요\n뼈의 형성과 유지에 필요', intake='1일 1회, 1회 1캡슐을 물과 함께 섭취하십시오.',
        hfCaution=HF_CAUTION, nutrition='1일 섭취량(1캡슐) 당 비타민D 25 μg (250%)', packUnit='27 g (300 mg × 90캡슐)', shelfLife='제조일로부터 24개월',
        storage=HF_STORE, safety='어린이의 손이 닿지 않는 곳에 보관하십시오.', gmo='해당 없음'),
   dict(name='비타민C · D 2종 세트', category='세트', volume='비타민C 60정 + 비타민D 90정', price=27900, listPrice=29800, image='SVHF6MUWVZ', foodType='hf',
        description='데일리 비타민C 500과 데일리 비타민D 25를 한 상자에 담았습니다.', application='두 제품을 각각 하루 한 번 섭취하세요.',
        function='비타민C: 결합조직 형성과 기능유지에 필요, 철의 흡수에 필요, 유해산소로부터 세포를 보호하는데 필요\n비타민D: 칼슘과 인이 흡수되고 이용되는데 필요, 뼈의 형성과 유지에 필요',
        intake='비타민C 1일 1회 1정, 비타민D 1일 1회 1캡슐을 물과 함께 섭취하십시오.', hfCaution=HF_CAUTION,
        nutrition='비타민C 1정 당 비타민C 500 mg (500%) / 비타민D 1캡슐 당 비타민D 25 μg (250%)', packUnit='비타민C 48 g (800 mg × 60정), 비타민D 27 g (300 mg × 90캡슐)',
        shelfLife='제조일로부터 24개월', storage=HF_STORE, safety='어린이의 손이 닿지 않는 곳에 보관하십시오.', gmo='해당 없음'),
   dict(name='허브 블렌드 티', category='차', volume='1.2 g × 20티백', price=9900, image='UASWOBMBJ0', foodType='food',
        description='페퍼민트와 레몬그라스를 섞은 허브차입니다. 식사 뒤 따뜻하게 우려 드세요.', application='끓는 물 200 mL에 티백 하나를 넣고 3분 우립니다.',
        origin='페퍼민트(이집트산), 레몬그라스(베트남산)', shelfLife='제조일로부터 18개월', storage='직사광선을 피해 서늘한 곳에 보관', allergen='해당 없음'),
   dict(name='블루베리 오트밀 컵', category='간편식', volume='45 g × 6컵', price=12900, image='F7TE35CV6D', foodType='food',
        description='뜨거운 물만 부으면 되는 오트밀 컵입니다. 블루베리와 아몬드 슬라이스를 넣었습니다.', application='뜨거운 물 150 mL를 붓고 3분 뒤 저어 드세요.',
        origin='귀리(호주산), 블루베리(미국산), 아몬드(미국산)', shelfLife='제조일로부터 12개월', storage='직사광선을 피해 서늘한 곳에 보관',
        allergen='아몬드 함유. 같은 시설에서 우유, 대두를 사용합니다.'),
   dict(name='볶은 호두 한 줌', category='견과', volume='20 g × 14봉', price=15900, image='KQK5TLH6E1', foodType='food',
        description='낮은 온도에서 볶은 호두를 하루 한 봉씩 나눠 담았습니다.', application='개봉 후 바로 드시고, 남은 봉은 밀봉해 보관하세요.',
        origin='호두(미국산)', shelfLife='제조일로부터 9개월', storage='직사광선과 습기를 피해 서늘한 곳에 보관', allergen='호두 함유.'),
  ])

ONLY = sys.argv[2:]

def photo(name):
    CACHE.mkdir(parents=True, exist_ok=True)
    path = CACHE / (name + '.jpg')
    if not path.exists():
        req = urllib.request.Request(CDN + name + '.jpg', headers={'User-Agent': 'storefront-sample-builder/1.0'})
        path.write_bytes(urllib.request.urlopen(req, timeout=30).read())
    im = Image.open(path).convert('RGB')
    im.thumbnail((960, 960))
    out = io.BytesIO(); im.save(out, 'WEBP', quality=78, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(out.getvalue()).decode()

used = {}
for industry, data in SAMPLES.items():
    if ONLY and industry not in ONLY:
        continue
    project = {k: v for k, v in data.items() if k != 'products'}
    project.update(id='sample-' + industry, project=data['brand'] + ' 예시 프로젝트', industry=industry, client='시연용 샘플',
                   promotion='시연용 샘플 스토어 · 상품과 가격은 예시입니다')
    for key in ('hero', 'storyImage'):
        used.setdefault(project[key], industry); project[key] = photo(project[key])
    project['products'] = []
    for i, item in enumerate(data['products']):
        item = dict(item); used.setdefault(item['image'], industry)
        item['image'] = photo(item['image']); item['id'] = f'{industry}-{i + 1}'
        project['products'].append(item)
    js = 'window.StudioSamples=window.StudioSamples||{};window.StudioSamples.' + industry + '=' + json.dumps(project, ensure_ascii=False, separators=(',', ':')) + ';\n'
    target = ROOT / 'samples' / (industry + '.js'); target.parent.mkdir(exist_ok=True)
    target.write_text(js, encoding='utf-8')
    print(target.name, round(len(js) / 1024), 'KB')

lines = ['# 샘플 사진 출처', '', '업종별 샘플(samples/*.js)의 사진은 모두 StockSnap에 CC0(퍼블릭 도메인)으로 공개된 사진입니다.',
         'Openverse API(api.openverse.org)에서 라이선스를 CC0로 걸러 찾았습니다. CC0는 출처 표시 없이 상업적으로 쓸 수 있지만, 확인할 수 있도록 남깁니다.',
         '사진 속 인물·상표가 드러나는 사진은 고르지 않았습니다. 샘플의 브랜드명, 상품명, 가격, 문구는 시연용으로 지어낸 것입니다.', '',
         '| 업종 | 파일 | 사진가 | StockSnap 제목 |', '| --- | --- | --- | --- |']
credits = ROOT / 'samples' / 'CREDITS.md'
if ONLY and credits.exists():
    lines = credits.read_text(encoding='utf-8').rstrip('\n').split('\n')
for name, industry in used.items():
    author, title_ = PHOTOS[name]
    row = f'| {industry} | {CDN}{name}.jpg | {author} | {title_} |'
    if row not in lines:
        lines.append(row)
(ROOT / 'samples' / 'CREDITS.md').write_text('\n'.join(lines) + '\n', encoding='utf-8')
print('credits', len(used))

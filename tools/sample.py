"""Rebuild sample.js with the full YUNLU line-up (3 lines x toner, serum, cream, set).

Usage: python tools/sample.py <yunlu assets folder>
The assets folder is YUNLU-Studio-v2/yunlu/assets. Prices and the line-up are the confirmed YUNLU sample values.
"""
import base64
import io
import json
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ASSETS = Path(sys.argv[1])

LINES = [
    ('green', '그린 티', ('녹차추출물과', '판테놀'), ['물처럼 가벼운', '맑은 젤 타입의', '산뜻하게 펴 발리는'], 'green'),
    ('blue', '워터 블루', ('소듐하이알루로네이트와', '글리세린'), ['맑고 촉촉한', '물방울처럼 부드럽게 퍼지는', '촉촉한 젤 타입의'], 'blue'),
    ('rose', '카멜리아', ('동백나무씨오일과', '호호바씨오일'), ['부드러운 밀크 타입의', '밀도 있게 감기는', '매끄럽고 풍부한'], 'rose-campaign'),
]
TYPES = [
    ('toner', '토너', '150 mL', 24000, '세안 직후 손바닥에 덜어 얼굴 안쪽에서 바깥쪽으로 부드럽게 펴 바르세요.'),
    ('serum', '세럼', '30 mL', 32000, '토너를 바른 후 두세 방울을 덜어 양 볼과 이마에 얇게 펴 바르세요.'),
    ('cream', '크림', '50 mL', 36000, '스킨케어 마지막 단계에 적당량을 덜어 얼굴과 목에 고르게 펴 바르세요.'),
]


def data_url(path, size=None, quality=80):
    if size is None:
        return 'data:image/webp;base64,' + base64.b64encode(path.read_bytes()).decode()
    image = Image.open(path).convert('RGB')
    image.thumbnail(size)
    buffer = io.BytesIO()
    image.save(buffer, 'WEBP', quality=quality, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(buffer.getvalue()).decode()


def main():
    source = (ROOT / 'sample.js').read_text(encoding='utf-8')
    sample = json.loads(source[source.index('{'):source.rstrip().rstrip(';').rindex('}') + 1])
    kept = {p['id']: p for p in sample['products']}
    products = []
    for line_id, line_name, (key_a, key_b), feels, set_image in LINES:
        for (type_id, type_name, volume, price, use), feel in zip(TYPES, feels):
            # The green tea products keep their original ids and copy.
            product_id = type_id if line_id == 'green' else line_id + '-' + type_id
            product = dict(kept.get(product_id, {}))
            product.update({
                'id': product_id, 'name': line_name + ' ' + type_name, 'category': type_name,
                'price': price, 'volume': volume,
                'image': data_url(ASSETS / (line_id + '-' + type_id + '.webp')),
            })
            product.setdefault('description', feel + ' ' + type_name + '을 상정한 시안입니다.')
            product.setdefault('ingredients', key_a + ' ' + key_b + '을 고려한 가상 배합입니다. 전성분과 함량은 제품 확정 후 공개합니다.')
            product.setdefault('application', use)
            product.setdefault('routine', '세안 → 토너 → 세럼 → 크림.')
            if product_id == 'rose-toner':
                product['soldOut'] = True
            products.append(product)
        products.append({
            'id': line_id + '-set', 'name': line_name + ' 3종 세트', 'category': '세트',
            'price': 78000, 'listPrice': 92000, 'volume': '150 + 30 + 50 mL',
            'benefit': '단품 세 개를 따로 살 때보다 14,000원 적게 듭니다.',
            'image': data_url(ASSETS / (set_image + '.webp'), (960, 640)),
            'description': line_name + ' 토너, 세럼, 크림을 한 번에 담은 세트입니다.',
            'application': '토너, 세럼, 크림 순서로 사용하세요.',
            'routine': '세안 → 토너 → 세럼 → 크림.',
        })
    sample['products'] = products
    sample.update({
        'template': 'launch', 'industry': 'beauty', 'theme': 'sage', 'typeface': 'gowun', 'bodyFont': 'pretendard',
        'rounded': 'square', 'density': 'regular',
        'coupon': '첫 구매 10% 할인 쿠폰 · 시연용', 'eventStart': '2026-12-18', 'eventEnd': '2026-12-31',
    })
    text = 'window.YunluStudioSample=' + json.dumps(sample, ensure_ascii=False) + ';\n'
    (ROOT / 'sample.js').write_text(text, encoding='utf-8')
    print('sample.js', round(len(text.encode()) / 1024), 'KB,', len(products), 'products')


if __name__ == '__main__':
    main()

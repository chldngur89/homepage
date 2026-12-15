import { describe, expect, it } from 'vitest';
import { createProductDraft, EMPTY_FACTS, validateFacts, validatePhoto, safeProductLink } from './productDraft';
describe('첫 상품 체험의 사실과 복구', () => {
  it('입력하지 않은 가격·할인·재고를 만들지 않는다', () => {
    const result = createProductDraft({...EMPTY_FACTS, name:'수제 비누', description:'무향 비누'});
    expect(result.price).toBe('');
    expect(result.caption).toBe('수제 비누\n\n무향 비누');
  });
  it('확인한 가격만 보존한다', () => {
    expect(createProductDraft({...EMPTY_FACTS, name:'비누', description:'무향', price:'5,000원'}).caption).toContain('가격: 5,000원');
  });
  it('예시 결과를 실제 판매 정보와 구분한다', () => {
    expect(createProductDraft({...EMPTY_FACTS, name:'비누', description:'무향'}, true).caption).toContain('체험 예시');
  });
  it('필수 정보와 안전한 링크를 확인한다', () => {
    expect(validateFacts(EMPTY_FACTS)).toContain('상품명');
    expect(() => safeProductLink('javascript:alert(1)')).toThrow();
    expect(() => safeProductLink('https://user:password@example.com')).toThrow();
  });
  it('읽을 수 없거나 너무 큰 사진에 복구 안내를 제공한다', () => {
    expect(validatePhoto({size:10, type:'image/heic'})).toContain('JPG');
    expect(validatePhoto({size:9*1024*1024, type:'image/png'})).toContain('8MB');
    expect(validatePhoto({size:0,type:'image/png'})).toContain('비어');
  });
});

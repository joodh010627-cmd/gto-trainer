# RFI Range Trainer

Texas Hold'em 6-Max NL25 Cash Game의 RFI(Raise First In) Range를 암기하기 위한 플래시카드 스타일 트레이너입니다.

## 게임 설정

- **게임**: NL25 (5% Rake, 8bb Cap)
- **형식**: 6-Max Ring Game
- **스택**: 100bb Effective
- **오픈 사이즈**: 2.5x

## 기능

- 🎯 **Exact Mode**: Raise/Call/Fold 빈도를 0/25/50/75/100에서 정확히 선택
- 🃏 **카드 시각화**: 2-color 클래식 덱 스타일 SVG 카드
- 🎲 **6-Ring 테이블**: 포지션별 FOLD 애니메이션
- 📊 **통계 추적**: localStorage 기반 세션/포지션/핸드별 정확도
- 📱 **반응형**: 모바일/태블릿/데스크탑 지원
- ⌨️ **키보드 단축키**: Enter(제출), Space(다음)

## 포지션

| 포지션 | 설명 |
|--------|------|
| UTG | Under The Gun (첫 액션) |
| HJ | Hijack |
| CO | Cutoff |
| BTN | Button (딜러) |
| SB | Small Blind |

## 사용 방법

1. 포지션/카테고리/문제 수를 선택
2. "시작하기" 클릭
3. 제시된 핸드에 대해 Raise/Fold(SB는 Call 포함) 빈도를 선택
4. 합이 100%가 되면 "확인" 클릭
5. 결과 확인 후 "다음" 클릭

## 개발

순수 HTML/CSS/JavaScript로 구현되어 빌드 과정이 필요 없습니다.

### 로컬 실행

```bash
# 방법 1: npx serve 사용
npx serve .

# 방법 2: Python HTTP 서버
python -m http.server 3000

# 방법 3: VS Code Live Server 확장 사용
```


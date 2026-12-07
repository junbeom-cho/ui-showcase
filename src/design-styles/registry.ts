import type { DesignStyle } from "./types";

/** Fixed order: sidebar, previous/next links and the index grid all follow it. */
export const designStyles: DesignStyle[] = [
  {
    id: "skeuomorphism",
    name: "스큐어모피즘",
    englishName: "Skeuomorphism",
    aliases: ["Realism"],
    description: "실제 물건의 재질·빛·질감을 흉내 낸 스타일",
    context: "iOS 6 이전 아이폰 앱처럼 2000~2012년 무렵 널리 쓰였다.",
    traits: [
      {
        slot: "demo-backdrop",
        title: "가죽·금속·종이 같은 재질 질감",
        description:
          "데모 뒤 바탕과 카드 표면이 나무, 가죽 같은 실제 재질처럼 보입니다.",
      },
      {
        slot: "button",
        title: "위에서 비추는 빛의 광택과 그라디언트",
        description:
          "저장 버튼은 위쪽이 밝고 아래로 갈수록 어두워져, 빛을 받은 물체처럼 보입니다.",
      },
      {
        slot: "input",
        title: "볼록한 버튼과 오목하게 파인 입력칸·스위치 홈",
        description:
          "검색칸과 스위치 트랙은 안쪽 그림자로 표면에 파인 홈처럼 보입니다.",
      },
      {
        slot: "card",
        title: "바느질선·나사 같은 사실적 디테일",
        description:
          "카드 가장자리의 점선이 가죽 제품의 바느질선을 흉내 냅니다.",
      },
    ],
  },
  {
    id: "flat",
    name: "플랫 디자인",
    englishName: "Flat design",
    aliases: ["Metro"],
    description:
      "그림자·그라디언트·질감 없이 단색 면과 선명한 색만 쓰는 스타일",
    context: "2012~2013년 Windows 8의 Metro, iOS 7과 함께 퍼졌다.",
    traits: [
      {
        slot: "button",
        title: "단색 면",
        description: "버튼은 그라디언트 없이 한 가지 색으로만 칠해져 있습니다.",
      },
      {
        slot: "card",
        title: "그림자 없음",
        description:
          "카드와 버튼 어디에도 그림자가 없어 모든 요소가 같은 높이에 있는 것처럼 보입니다.",
      },
      {
        slot: "badge",
        title: "선명한 원색",
        description: "배지와 버튼은 채도가 높은 원색 계열로 눈에 띕니다.",
      },
      {
        slot: "demo-icon-bell",
        title: "단순한 선 아이콘과 큰 글자",
        description:
          "아이콘은 원색 원 안에 장식 없는 흰 선으로 그리고, 이름은 크고 굵게 씁니다.",
      },
    ],
  },
  {
    id: "material",
    name: "머티리얼",
    englishName: "Material Design",
    aliases: ["Material You"],
    description:
      "종이 같은 면이 높이(층)를 가지고, 그림자로 위아래를 표현하는 구글의 디자인 언어",
    context: "2014년 구글이 발표했고, 2021년 Material You(M3)로 바뀌었다.",
    traits: [
      {
        slot: "card",
        title: "높이에 따라 달라지는 그림자(elevation)",
        description:
          "카드는 바탕보다 한 층 떠 있고, 그 높이만큼 아래에 그림자가 생깁니다.",
      },
      {
        slot: "button",
        title: "누를 때 퍼지는 물결(ripple)",
        description:
          "버튼을 눌렀다 떼면 가운데에서 밝은 원이 물결처럼 퍼졌다가 사라집니다.",
      },
      {
        slot: "switch",
        title: "알약 모양 버튼과 큰 둥근 모서리(M3)",
        description:
          "버튼과 스위치는 양 끝이 둥근 알약 모양이고, 스위치 손잡이가 큽니다.",
      },
      {
        slot: "badge",
        title: "한 가지 색에서 뽑은 톤 팔레트",
        description:
          "배지, 버튼, 막대가 모두 같은 색의 진하기만 다른 톤으로 칠해집니다.",
      },
    ],
  },
  {
    id: "neumorphism",
    name: "뉴모피즘",
    englishName: "Neumorphism",
    aliases: ["Soft UI"],
    description:
      "배경과 같은 색의 요소가 바탕에서 튀어나오거나 파인 듯 보이는 스타일",
    context: "2019~2020년 디자인 공유 사이트를 중심으로 유행했다.",
    traits: [
      {
        slot: "card",
        title: "요소 색 = 배경 색",
        description: "카드가 바탕과 같은 색이라, 그림자로만 모양이 드러납니다.",
      },
      {
        slot: "button",
        title: "왼쪽 위 밝은 그림자 + 오른쪽 아래 어두운 그림자 한 쌍",
        description:
          "버튼은 빛이 왼쪽 위에서 오는 것처럼 양쪽에 반대 색 그림자가 붙어 튀어나와 보입니다.",
      },
      {
        slot: "input",
        title: "눌리면 안쪽 그림자로 파임",
        description:
          "검색칸은 안쪽 그림자로 파여 있고, 버튼도 누르면 이렇게 파입니다.",
      },
      {
        slot: "badge",
        title: "낮은 대비(접근성 약점)",
        description:
          "테두리와 배지의 대비가 낮아 은은하지만, 경계를 알아보기 어려울 수 있습니다.",
      },
    ],
  },
  {
    id: "glassmorphism",
    name: "글래스모피즘",
    englishName: "Glassmorphism",
    aliases: ["Frosted glass"],
    description: "뒤가 흐리게 비치는 반투명 유리판을 겹친 스타일",
    context: "2020년 무렵 macOS Big Sur, Windows의 반투명 소재와 함께 퍼졌다.",
    traits: [
      {
        slot: "card",
        title: "뒤 배경을 흐리게 하는 블러",
        description:
          "카드 뒤의 색 덩어리가 젖빛 유리 너머처럼 흐리게 보입니다.",
      },
      {
        slot: "input",
        title: "반투명한 흰 바탕",
        description:
          "검색칸과 카드는 흰색을 옅게 깔아 뒤가 비치면서도 글이 읽힙니다.",
      },
      {
        slot: "button",
        title: "얇고 밝은 테두리",
        description:
          "유리 가장자리가 빛을 받은 것처럼 1px 밝은 테두리가 둘러져 있습니다.",
      },
      {
        slot: "demo-backdrop",
        title: "뒤에 화려한 배경이 있어야 효과가 남",
        description:
          "바탕의 선명한 색 번짐이 없으면 유리 효과가 거의 보이지 않습니다.",
      },
    ],
  },
  {
    id: "claymorphism",
    name: "클레이모피즘",
    englishName: "Claymorphism",
    aliases: ["Clay UI"],
    description: "점토로 빚은 듯 말랑하고 통통한 입체 스타일",
    context: "2021년 무렵 일러스트와 앱 시안에서 퍼졌다.",
    traits: [
      {
        slot: "card",
        title: "아주 큰 둥근 모서리",
        description:
          "카드와 버튼의 모서리가 크게 둥글어 손으로 빚은 덩어리처럼 보입니다.",
      },
      {
        slot: "button",
        title: "바깥 그림자 + 안쪽 밝은·어두운 그림자",
        description:
          "버튼 안쪽 위는 밝고 아래는 어두워 통통하게 부푼 느낌이 납니다.",
      },
      {
        slot: "badge",
        title: "파스텔 색",
        description:
          "요소들이 바탕과 다른 부드러운 파스텔 색으로 칠해져 있습니다.",
      },
      {
        slot: "avatar",
        title: "떠 있는 듯한 부피감",
        description:
          "아바타와 카드가 바탕 위에 둥실 떠 있는 것처럼 아래에 부드러운 그림자가 집니다.",
      },
    ],
  },
  {
    id: "neo-brutalism",
    name: "네오 브루탈리즘",
    englishName: "Neo-brutalism",
    aliases: ["Neubrutalism"],
    description: "굵은 검은 테두리와 흐림 없는 그림자로 투박하게 꾸민 스타일",
    context:
      "2021~2022년 무렵 개인 웹사이트, 스타트업 랜딩 페이지에서 유행했다.",
    traits: [
      {
        slot: "card",
        title: "굵은 검은 테두리",
        description:
          "카드, 버튼, 입력칸이 모두 굵은 검은 선으로 둘러져 있습니다.",
      },
      {
        slot: "button",
        title: "블러 없이 어긋난 단단한 그림자",
        description:
          "그림자가 흐려지지 않고 오른쪽 아래로 딱 잘린 검은 면으로 붙어 있습니다.",
      },
      {
        slot: "badge",
        title: "강한 원색",
        description: "바탕과 배지에 노랑, 분홍 같은 강한 원색을 그대로 씁니다.",
      },
      {
        slot: "demo-name",
        title: "각지고 투박한 글자",
        description:
          "이름 같은 글자를 아주 굵고 촘촘하게 써서 거친 인상을 줍니다.",
      },
    ],
  },
  {
    id: "3d-icons",
    name: "3D 아이콘",
    englishName: "3D icons",
    aliases: ["3D illustration"],
    description:
      "렌더링한 입체 아이콘을 주인공으로 두고 나머지는 깔끔하게 둔 스타일",
    context: "2020~2021년 무렵 3D 렌더 아이콘과 이모지 세트가 공개되며 퍼졌다.",
    traits: [
      {
        slot: "demo-icon-bell",
        title: "조명과 질감이 있는 입체 아이콘",
        description:
          "종 아이콘은 선이 아니라 빛과 그림자가 있는 입체 물체로 그려져 있습니다.",
      },
      {
        slot: "demo-icon-storage",
        title: "크고 눈에 띄는 아이콘",
        description: "아이콘이 글자보다 먼저 눈에 들어올 만큼 크게 놓입니다.",
      },
      {
        slot: "card",
        title: "단순하고 밝은 나머지 UI",
        description: "아이콘이 돋보이도록 카드와 버튼은 밝고 단순하게 둡니다.",
      },
      {
        slot: "demo-icon-cloud",
        title: "부드러운 그림자",
        description:
          "아이콘 아래에 부드럽게 번지는 그림자가 있어 살짝 떠 보입니다.",
      },
    ],
  },
  {
    id: "liquid-glass",
    name: "리퀴드 글래스",
    englishName: "Liquid Glass",
    aliases: [],
    description: "가장자리에서 빛이 휘고 반사되는, 물방울 같은 유리 스타일",
    context: "2025년 애플이 운영체제 전반에 도입했다.",
    note: "굴절 효과는 Chrome 계열 브라우저에서 가장 잘 보입니다.",
    traits: [
      {
        slot: "card",
        title: "가장자리의 굴절",
        description:
          "카드 가장자리 너머의 배경이 렌즈를 통과한 것처럼 휘어 보입니다.",
      },
      {
        slot: "switch",
        title: "가장자리를 따라 흐르는 반사 하이라이트",
        description:
          "스위치와 버튼의 테두리를 따라 빛이 맺힌 밝은 선이 보입니다.",
      },
      {
        slot: "input",
        title: "매우 투명함(글래스모피즘보다 덜 흐림)",
        description:
          "검색칸 뒤의 배경이 거의 그대로 비칩니다. 젖빛 유리보다 맑은 유리에 가깝습니다.",
      },
      {
        slot: "demo-actions",
        title: "콘텐츠 위에 떠 있는 캡슐 모양 컨트롤",
        description: "버튼들이 하나의 캡슐 안에 모여 콘텐츠 위에 떠 있습니다.",
      },
    ],
  },
  // D-026
  {
    id: "swiss",
    name: "스위스 스타일",
    englishName: "Swiss Style",
    aliases: [
      "International Typographic Style",
      "International Style",
      "국제 타이포그래피 양식",
    ],
    description:
      "격자 위에 굵은 산세리프 글자를 왼쪽 정렬로 놓고, 흰 바탕·검정 글자·빨강 한 가지 색만 쓰는 스타일",
    context:
      "1950~60년대 스위스 바젤·취리히의 그래픽 디자이너들이 만들었고, 포스터와 기업 아이덴티티·공공 안내 표지로 전 세계에 퍼졌다.",
    traits: [
      {
        slot: "demo-backdrop",
        title: "보이지 않는 격자(그리드)",
        description:
          "바탕에 깔린 12칸 세로줄 격자에 맞춰 모든 요소가 줄을 섭니다.",
      },
      {
        slot: "demo-name",
        title: "굵고 좁게 붙인 산세리프 글자",
        description:
          "이름과 제목은 헬베티카 계열 글꼴을 굵게, 글자 사이를 좁혀 왼쪽 정렬로 씁니다.",
      },
      {
        slot: "card",
        title: "그림자·둥근 모서리 없이 검은 선으로 나눔",
        description:
          "카드는 위쪽의 굵은 검은 선 하나로 구역을 나누고, 목록 사이에는 가는 선을 긋습니다.",
      },
      {
        slot: "button",
        title: "흑백에 빨강 한 가지",
        description:
          "저장 버튼처럼 가장 중요한 것만 빨강으로 칠하고, 나머지는 검정과 흰색으로 둡니다.",
      },
    ],
  },
  {
    id: "editorial",
    name: "에디토리얼",
    englishName: "Editorial",
    aliases: ["Editorial design", "Magazine style", "매거진 스타일"],
    description:
      "잡지·신문 지면처럼 크림색 종이에 세리프 제목, 가는 괘선, 넉넉한 여백을 쓰는 스타일",
    context:
      "인쇄 잡지와 신문의 편집 디자인에서 왔고, 2010년대 이후 온라인 매거진과 뉴스 사이트, 브랜드 블로그에서 널리 쓰였다.",
    traits: [
      {
        slot: "demo-name",
        title: "세리프 제목 + 산세리프 본문",
        description:
          "이름과 제목, 숫자는 명조 계열 세리프로, 나머지 글은 산세리프로 써서 지면처럼 보입니다.",
      },
      {
        slot: "card",
        title: "구역을 여는 가는 이중 괘선",
        description:
          "카드는 테두리 대신 위쪽의 가는 이중선으로 시작해, 신문 기사 단락처럼 나뉩니다.",
      },
      {
        slot: "badge",
        title: "자간을 넓힌 작은 라벨",
        description:
          "배지는 작은 글자를 넓게 띄워 가는 테두리 안에 넣어, 잡지의 꼭지 이름처럼 보입니다.",
      },
      {
        slot: "progress-indicator",
        title: "절제된 강조색 하나",
        description:
          "진행 막대와 고른 탭만 짙은 와인색으로 칠하고, 나머지는 먹색과 크림색으로 둡니다.",
      },
    ],
  },
  {
    id: "terminal",
    name: "터미널",
    englishName: "Terminal",
    aliases: ["Retro terminal", "CRT style", "Hacker style", "레트로 터미널"],
    description:
      "검은 화면에 초록 고정폭 글자만으로 그린, 옛 CRT 터미널을 흉내 낸 스타일",
    context:
      "1970~80년대 VT100 같은 단말기와 초록 형광 모니터의 화면에서 왔고, 개발자 도구와 해커 분위기의 사이트에서 다시 쓰였다.",
    traits: [
      {
        slot: "demo-backdrop",
        title: "검은 화면 위 주사선과 형광 번짐",
        description:
          "바탕과 카드에 가는 가로줄(주사선)이 깔리고, 초록 글자가 살짝 번져 빛나 보입니다.",
      },
      {
        slot: "card",
        title: "고정폭 글꼴과 1px 선으로 그린 상자",
        description:
          "모든 글자는 고정폭 글꼴이고, 카드와 입력칸은 둥근 모서리 없이 초록 선 하나로 그립니다.",
      },
      {
        slot: "button",
        title: "대괄호로 감싼 버튼",
        description:
          "버튼은 [ 저장 ]처럼 대괄호 안의 글자로 보이고, 기본 버튼은 색을 뒤집어 칠합니다.",
      },
      {
        slot: "progress",
        title: "글자 블록으로 채우는 막대",
        description:
          "진행 막대는 네모 블록이 한 칸씩 이어진 모양으로 차오릅니다.",
      },
    ],
  },
  {
    id: "y2k",
    name: "Y2K",
    englishName: "Y2K aesthetic",
    aliases: ["Cyber Y2K", "와이투케이", "밀레니엄 스타일"],
    description:
      "크롬 같은 금속 광택, 무지갯빛 파스텔, 반짝이는 알약 버튼으로 2000년 전후의 미래 낙관을 담은 스타일",
    context:
      "1998~2004년 무렵 아이맥, Mac OS X의 Aqua, 휴대폰·음악 플레이어 스킨과 함께 유행했고 2020년대에 다시 돌아왔다.",
    traits: [
      {
        slot: "demo-backdrop",
        title: "무지갯빛 파스텔과 반짝이",
        description:
          "바탕은 하늘색·연보라·분홍이 섞인 홀로그램 색에 흰 격자와 작은 별이 흩어져 있습니다.",
      },
      {
        slot: "button",
        title: "광택 띠가 있는 알약 모양 버튼",
        description:
          "저장 버튼은 위쪽 절반에 흰 광택 띠가 있는 파란 알약 모양이라 젤리처럼 반짝여 보입니다.",
      },
      {
        slot: "demo-topbar",
        title: "크롬·은색 금속 그라디언트",
        description:
          "상단바와 취소 버튼은 가운데에서 명암이 확 갈리는 은색 그라디언트로 광낸 금속처럼 보입니다.",
      },
      {
        slot: "card",
        title: "금속 테두리와 별 장식의 둥근 카드",
        description:
          "카드는 모서리가 둥글고 은빛 테두리를 둘렀으며, 귀퉁이에 작은 별(✦)이 반짝입니다.",
      },
    ],
  },
  {
    id: "memphis",
    name: "멤피스",
    englishName: "Memphis design",
    aliases: ["Memphis Group", "Memphis Milano", "멤피스 디자인"],
    description:
      "기하학 무늬와 부딪히는 파스텔·원색, 굵은 검은 윤곽으로 장난스럽게 꾸민 스타일",
    context:
      "1981년 밀라노에서 에토레 소트사스의 멤피스 그룹이 시작해 1980년대 가구·패션·TV 그래픽에 퍼졌고, 2010년대 후반 웹 일러스트로 다시 유행했다.",
    traits: [
      {
        slot: "demo-backdrop",
        title: "물결·점·도형 무늬",
        description:
          "바탕에 파란 물결선, 분홍 점, 테두리를 두른 노란 원과 민트 삼각형이 장난스럽게 흩어져 있습니다.",
      },
      {
        slot: "card",
        title: "상자 뒤로 비죽 나온 무늬 도형",
        description:
          "카드 뒤에 줄무늬 판이 어긋나게 깔려 있고, 모서리에는 동그라미가 삐져나와 있습니다.",
      },
      {
        slot: "button",
        title: "부딪히는 파스텔·원색과 굵은 검은 윤곽",
        description:
          "코발트색 버튼 뒤에 분홍 도형이 겹쳐 있고, 모든 요소를 굵은 검은 선으로 둘렀습니다.",
      },
      {
        slot: "progress",
        title: "흑백 줄무늬 포인트",
        description:
          "진행 막대의 빈 부분이 검정·흰색 사선 줄무늬로 칠해져 있습니다.",
      },
    ],
  },
  {
    id: "aurora",
    name: "오로라 그라디언트",
    englishName: "Aurora gradient",
    aliases: ["Mesh gradient", "Aurora UI", "메시 그라디언트"],
    description:
      "어두운 바탕에 흐릿하게 번진 색 빛과 빛나는 그라디언트 테두리를 쓰는 스타일",
    context:
      "2020년 무렵부터 Stripe, Linear 같은 SaaS 제품의 랜딩 페이지와 대시보드를 중심으로 널리 퍼졌다.",
    traits: [
      {
        slot: "demo-backdrop",
        title: "어두운 바탕 위로 흐릿하게 번진 빛",
        description:
          "짙은 남색 바탕에 보라·청록·분홍·파랑 빛이 크게 번져 오로라처럼 보이고, 고운 입자가 살짝 깔려 있습니다.",
      },
      {
        slot: "card",
        title: "얇은 그라디언트 테두리",
        description:
          "반투명한 어두운 카드 가장자리를 보라에서 청록, 분홍으로 바뀌는 1px 선이 감쌉니다.",
      },
      {
        slot: "button",
        title: "그라디언트로 채우고 빛나는 주요 버튼",
        description:
          "저장 버튼은 보라에서 자홍으로 이어지는 그라디언트로 채워지고, 주위로 은은한 빛이 번집니다.",
      },
      {
        slot: "demo-icon-cloud",
        title: "빛나는 고리 아이콘",
        description:
          "아이콘은 어두운 원을 그라디언트 고리가 둘러싸고, 아이콘 색으로 은은하게 빛납니다.",
      },
    ],
  },
];

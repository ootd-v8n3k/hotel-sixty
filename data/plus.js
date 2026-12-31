"use strict";
// 방마다 덧붙이는 것
// pair : 헷갈리는 둘을 가르는 기준과 빠른 문제. it = [문장(___ 자리), 뜻, 정답(0 또는 1), 이유]
// own  : 배운 규칙을 내 말로 바꾼 것 중 맞는 것 고르기. 첫 번째가 정답
// toeic: 같은 규칙이 토익에서는 어떤 모양으로 나오는지. o의 첫 번째가 정답
// pic  : 말보다 그림이 나은 설명 단계에 붙일 그림 이름 (js/me.js의 PICS)
const PLUS = {
  1: {
    pair: { h: "a를 붙일까, 말까?", A: ["a", "셀 수 있는 사람이나 물건 하나를 처음 말할 때"], B: ["(없음)", "이름일 때, my가 있을 때, new처럼 꾸미는 말만 있을 때"], it: [
      ["Mina is ___ student.", "미나는 학생이야.", 0, "학생은 셀 수 있고, 미나 한 명이니까 a가 필요해."],
      ["Mina is ___ new.", "미나는 신입이야.", 1, "new는 꾸미는 말이라 셀 수 없어. 뒤에 student 같은 말이 없으면 a도 없어."],
      ["This is ___ my hotel.", "이건 내 호텔이야.", 1, "my가 이미 그 자리에 있어. a와 my는 같이 못 써."],
      ["This is ___ new hotel.", "이건 새 호텔이야.", 0, "hotel이 있으니까 하나라는 표시가 필요해. a는 new 앞에 와."],
      ["I am ___ Jun.", "나는 준이야.", 1, "이름 앞에는 a를 안 붙여."],
      ["Daniel is ___ new student.", "대니얼은 새로 온 학생이야.", 0, "student 한 명이니까 a. 꾸미는 말 new가 끼어도 a는 맨 앞이야."],
    ] },
    own: [
      ["그러니까 주인공이 누구인지 보고 am, is, are 중에 고르는 거지?", "맞아. 뒤에 오는 말은 상관없고 주인공만 보면 돼."],
      ["그러니까 뒤에 사람이 오면 is, 물건이 오면 are인 거지?", "뒤에 오는 말은 상관없어. I면 am, You면 are, 나머지 하나는 is야."],
      ["그러니까 am, is, are는 뜻이 달라서 골라 쓰는 거지?", "뜻은 셋 다 '~이다'로 같아. 주인공에 따라 모양만 바뀌어."],
    ],
    toeic: { p: "토익 읽기의 첫 부분(파트 5)은 이렇게 생겼어. 빈칸에 들어갈 말을 넷 중에서 고르는 문제 30개야. 주인공에 맞는 모양을 고르는 문제도 여기에 나와.", q: "My hotel ___ new.", ko: "내 호텔은 새 거야.", o: [["is", "주인공 My hotel은 하나니까 is야."], ["am", "am은 I 뒤에만 와."], ["are", "are는 You나 여럿일 때 써."], ["a", "a는 '하나'라는 표시야. '~이다'를 대신할 수 없어."]] },
  },
  2: {
    pic: { 0: "isare" },
    pair: { h: "is일까, are일까?", A: ["is", "한 명, 하나일 때"], B: ["are", "둘 이상일 때, 그리고 you일 때"], it: [
      ["My friend ___ a guest.", "내 친구는 손님이야.", 0, "friend에 -s가 없으니까 한 명이야."],
      ["My friends ___ guests.", "내 친구들은 손님이야.", 1, "friends는 여럿이야."],
      ["Jun and I ___ new.", "준과 나는 신입이야.", 1, "I가 보여도 am이 아니야. 준과 나, 둘을 합쳐서 세니까 are야."],
      ["It ___ my room.", "그건 내 방이야.", 0, "it은 물건 하나야."],
      ["You and Mina ___ friends.", "너와 미나는 친구야.", 1, "둘이니까 are야."],
      ["My old friend ___ a manager.", "내 오랜 친구는 매니저야.", 0, "old가 끼어도 친구는 한 명이야."],
    ] },
    own: [
      ["그러니까 and로 이은 것까지 다 합쳐서 둘 이상이면 are인 거지?", "맞아. 앞에서부터 '누가?'를 찾아서 몇 명인지 세면 돼."],
      ["그러니까 바로 앞에 있는 말이 한 명이면 is인 거지?", "Jun and Mina에서 바로 앞은 미나 한 명이지만, 둘을 합쳐서 세니까 are야."],
      ["그러니까 he, she, it은 전부 사람한테 쓰는 거지?", "it은 물건 하나에 써. 열쇠나 방은 it이야."],
    ],
    toeic: { p: "토익 문제는 주인공을 길게 써서 헷갈리게 해. '누가?'에 해당하는 말을 끝까지 찾아서 몇 명인지 세어 봐.", q: "Jun and Mina ___ new guests.", ko: "준과 미나는 새로 온 손님이야.", o: [["are", "준과 미나, 둘이니까 are야."], ["is", "바로 앞의 Mina만 보면 is 같지만, 둘을 합쳐서 세야 해."], ["am", "am은 I 뒤에만 와."], ["it", "it은 '그것'이야. '~이다' 자리에는 못 와."]] },
  },
  3: {
    pair: { h: "isn't일까, aren't일까?", A: ["isn't", "한 명, 하나일 때 (is + not)"], B: ["aren't", "둘 이상이거나 you일 때 (are + not)"], it: [
      ["Mina ___ busy today.", "미나는 오늘 안 바빠.", 0, "미나 한 명이니까 is, 그래서 isn't야."],
      ["You ___ tired.", "너는 안 피곤해.", 1, "You는 are, 그래서 aren't야."],
      ["My room ___ clean.", "내 방은 깨끗하지 않아.", 0, "방 하나니까 isn't야."],
      ["Jun and Mina ___ busy.", "준과 미나는 안 바빠.", 1, "둘이니까 aren't야."],
      ["This room ___ closed.", "이 방은 닫혀 있지 않아.", 0, "방 하나니까 isn't야."],
      ["You and I ___ tired.", "너와 나는 안 피곤해.", 1, "너와 나, 둘이니까 aren't야."],
    ] },
    own: [
      ["그러니까 not은 am, is, are 바로 뒤에 넣기만 하면 되는 거지?", "맞아. '~이다' 바로 뒤에 not. 나머지 순서는 그대로야."],
      ["그러니까 한국어처럼 not을 문장 맨 끝에 넣는 거지?", "맨 끝이 아니라 am, is, are 바로 뒤야. She is not busy처럼."],
      ["그러니까 not을 넣으면 am, is, are는 빼는 거지?", "빼면 안 돼. is not, are not처럼 둘이 붙어 다녀."],
    ],
    toeic: { p: "토익에서는 두 가지를 한꺼번에 물을 수 있어. not의 자리가 맞는지, 그리고 주인공에 맞는 모양인지. 하나씩 따로 확인하면 돼.", q: "This room ___ clean today.", ko: "이 방은 오늘 깨끗하지 않아.", o: [["is not", "방 하나니까 is, not은 그 바로 뒤야."], ["are not", "방 하나니까 are가 아니라 is야."], ["not is", "not은 is 앞이 아니라 바로 뒤에 와."], ["not", "is가 빠졌어. not 혼자서는 '~이 아니다'가 안 돼."]] },
  },
  4: {
    pair: { h: "알려 주는 말일까, 묻는 말일까?", A: ["you are", "주인공이 먼저 나와서 알려 줄 때"], B: ["are you", "am, is, are가 먼저 나와서 물어볼 때"], it: [
      ["___ very tired.", "너는 아주 피곤해.", 0, "알려 주는 말이니까 주인공 You가 먼저야."],
      ["___ a guest?", "너는 손님이니?", 1, "묻는 말이니까 Are가 먼저 나와."],
      ["___ happy today?", "너는 오늘 행복해?", 1, "끝에 물음표가 있어. 물을 때는 Are가 먼저야."],
      ["___ right.", "네 말이 맞아.", 0, "알려 주는 말이야."],
      ["___ my new manager?", "당신이 새로 온 제 매니저예요?", 1, "뒤에 오는 말이 길어도, 묻는 말이면 Are가 먼저야."],
      ["___ not busy.", "너는 안 바빠.", 0, "not이 있어도 알려 주는 말이면 You are 순서야."],
    ] },
    own: [
      ["그러니까 물어볼 때는 주인공이랑 am, is, are의 자리를 바꾸는 거지?", "맞아. You are를 Are you로 바꾸면 질문이 돼."],
      ["그러니까 순서는 그대로 두고 물음표만 붙이면 되는 거지?", "말로는 통할 때도 있지만, 글과 토익에서는 자리를 바꿔야 해. You are hungry는 Are you hungry?가 돼."],
      ["그러니까 Who나 What이 있으면 자리를 안 바꿔도 되는 거지?", "Who, What 다음에도 is, are가 먼저 와. What is your name?처럼."],
    ],
    toeic: { p: "토익 듣기 파트 2는 질문 하나를 듣고 알맞은 대답을 고르는 문제 25개야. 맨 앞의 Who, What을 잡는 게 첫걸음이지. 오늘은 그 질문의 모양부터 눈으로 확인하자.", q: "Who ___ your manager?", ko: "네 매니저는 누구야?", o: [["is", "your manager는 한 명이니까 is야."], ["are", "your가 있어서 are 같지만, 세는 건 manager 한 명이야."], ["am", "am은 I하고만 써."], ["you", "'~이다'가 빠졌어. Who 다음에는 is가 와야 해."]] },
  },
  5: {
pic: { 1: "where", 2: "athe" },
    pair: { h: "in일까, on일까?", A: ["in", "무언가의 안에 들어가 있을 때"], B: ["on", "무언가의 겉에 닿아 있을 때"], it: [
      ["The key is ___ my bag.", "그 열쇠는 내 가방 안에 있어.", 0, "가방 안에 들어가 있으니까 in이야."],
      ["Your bag is ___ the desk.", "네 가방은 책상 위에 있어.", 1, "책상 겉에 닿아 있으니까 on이야."],
      ["Mina is ___ Room 5.", "미나는 5호에 있어.", 0, "방 안에 들어가 있으니까 in이야."],
      ["My bag is ___ the floor.", "내 가방은 바닥에 있어.", 1, "바닥에 닿아 있으니까 on이야."],
      ["The guests are ___ the hotel.", "그 손님들은 호텔 안에 있어.", 0, "건물 안이니까 in이야."],
      ["Room 5 is ___ this floor.", "5호는 이 층에 있어.", 1, "층은 바닥처럼 밟고 선 면으로 봐서 on this floor라고 해."],
    ] },
    pair2: { h: "in일까, at일까?", A: ["in", "방, 가방, 건물처럼 둘러싸인 곳의 안일 때"], B: ["at", "문 앞, 안내 자리, 집처럼 '그 자리'를 콕 집을 때"], it: [
      ["Jun is ___ the desk.", "준은 안내 자리에 있어.", 1, "책상 속이 아니라 그 자리에 있는 거야."],
      ["My key is ___ this bag.", "내 열쇠는 이 가방 안에 있어.", 0, "가방 안이니까 in이야."],
      ["They are ___ home.", "그들은 집에 있어.", 1, "at home은 한 덩어리야."],
      ["The guests are ___ Room 7.", "그 손님들은 7호 안에 있어.", 0, "방 안이니까 in이야."],
      ["Who is ___ the door?", "문 앞에 누가 있어?", 1, "문이라는 그 자리에 있는 거야."],
      ["The man is ___ this room.", "그 남자는 이 방 안에 있어.", 0, "방 안이니까 in이야."],
    ] },
    pair3: { h: "a일까, the일까?", A: ["a", "듣는 사람이 '어떤 거?' 하고 물을 만한 하나를 말할 때"], B: ["the", "듣는 사람도 아는 바로 그것을 말할 때"], it: [
      ["This is ___ bag.", "이건 가방이야.", 0, "처음 말하는 어떤 가방 하나야."],
      ["Where is ___ key?", "그 열쇠는 어디에 있어?", 1, "'그 열쇠'라고 콕 집었으니까 the야."],
      ["I am ___ guest.", "나는 손님이야.", 0, "여러 손님 가운데 한 명이라는 말이야."],
      ["She is at ___ door.", "그녀는 문 앞에 있어.", 1, "어느 문인지 듣는 사람도 바로 알아. 그래서 처음부터 the야."],
      ["Is this ___ new bag?", "이거 새 가방이야?", 0, "처음 묻는 가방 하나야. 이미 말하던 가방이 아니야."],
      ["___ man is not here.", "그 남자는 여기 없어.", 1, "'그 남자'니까 the야."],
    ] },
    own: [
      ["그러니까 am, is, are 뒤에 장소가 오면 '~에 있다'인 거지?", "맞아. 단어는 그대로고, 뒤에 장소가 오느냐로 뜻이 갈려."],
      ["그러니까 '있다'는 '~이다'와 다른 단어를 따로 쓰는 거지?", "같은 am, is, are를 써. 뒤에 장소가 오면 '있다'로 읽으면 돼."],
      ["그러니까 the는 '이, 가'처럼 아무 말에나 붙이는 거지?", "the는 듣는 사람도 아는 '그거'일 때 붙여. 처음 말하는 거면 a야."],
    ],
    toeic: { p: "토익 듣기 파트 1은 사진을 보고 맞는 설명을 고르는 문제 6개야. 무엇이 어디에 있는지 말하는 in, on, at이 자주 들려. 읽기에서는 이렇게 빈칸으로 나와.", q: "Your key is ___ the desk.", ko: "네 열쇠는 책상 위에 있어.", o: [["on", "책상 겉에 닿아 있으니까 on이야."], ["am", "'~이다'는 is가 이미 하고 있어."], ["here", "here는 '여기에'라는 말이라 뒤에 the desk를 이어 붙일 수 없어."], ["where", "where는 '어디에'라고 물을 때 써."]] },
  },
  6: {
    pic: { 1: "many" },
    pair: { h: "a일까, an일까?", A: ["a", "바로 뒷말이 모음 소리로 시작하지 않을 때"], B: ["an", "바로 뒷말이 모음 소리(아, 에, 이, 오, 우)로 시작할 때"], it: [
      ["This is ___ old letter.", "이건 오래된 편지야.", 1, "바로 뒷말 old가 '오'로 시작해."],
      ["This is ___ letter.", "이건 편지야.", 0, "letter는 'ㄹ' 소리로 시작하니까 a야."],
      ["It is ___ open box.", "그건 열려 있는 상자야.", 1, "바로 뒷말 open이 '오'로 시작해."],
      ["It is ___ big window.", "그건 큰 창문이야.", 0, "big은 'ㅂ' 소리로 시작하니까 a야."],
      ["Mina is ___ old friend.", "미나는 오랜 친구야.", 1, "friend가 아니라 바로 뒷말 old의 소리를 봐."],
      ["This is ___ new bed.", "이건 새 침대야.", 0, "new는 'ㄴ' 소리로 시작하니까 a야."],
    ] },
    own: [
      ["그러니까 a랑 an은 바로 뒷말의 첫소리만 보고 고르는 거지?", "맞아. 뜻은 똑같이 '하나'야. 읽기 편한 쪽을 고를 뿐이야."],
      ["그러니까 물건 이름의 첫소리를 보고 고르는 거지?", "물건 이름이 아니라 '바로 뒷말'이야. letter는 a지만, old가 끼면 an old letter가 돼."],
      ["그러니까 특별한 물건이면 an을 쓰는 거지?", "뜻과는 상관없어. 소리만 보고 골라."],
    ],
    toeic: { p: "토익 파트 5에는 하나와 여럿을 가르는 문제도 나와. 앞에 있는 two, many 같은 말과 뒤에 있는 is, are가 답을 알려 줘.", q: "The two ___ are open.", ko: "그 창문 두 개는 열려 있어.", o: [["windows", "two와 are가 있으니까 여럿, 그래서 -s가 붙어."], ["window", "window 하나라면 two와 are가 올 수 없어."], ["a window", "two가 이미 개수를 말하고 있어서 a를 또 쓸 수 없어."], ["an window", "여럿이라 an이 필요 없고, window는 모음 소리로 시작하지도 않아."]] },
  },
  7: {
    pic: { 2: "have" },
    pair: { h: "am을 쓸까, 말까?", A: ["am", "뒤에 이름, 상태, 장소가 올 때"], B: ["(없음)", "뒤에 know, need 같은 동사가 올 때"], it: [
      ["I ___ tired.", "나는 피곤해.", 0, "tired는 상태야. 동사가 없으니까 am이 필요해."],
      ["I ___ know Mina.", "나는 미나를 알아.", 1, "know가 동사야. 동사 자리는 하나니까 am은 쉬어."],
      ["I ___ need water.", "나는 물이 필요해.", 1, "need가 동사라서 am이 필요 없어."],
      ["I ___ in the room.", "나는 방 안에 있어.", 0, "in the room은 장소야. '있다'를 맡을 am이 필요해."],
      ["I ___ work here.", "나는 여기서 일해.", 1, "work가 동사야. here가 있어도 am은 안 써."],
      ["I ___ a guest.", "나는 손님이야.", 0, "a guest는 동사가 아니야. am이 필요해."],
    ] },
    own: [
      ["그러니까 문장에 동사가 이미 있으면 am, is, are는 안 쓰는 거지?", "맞아. 한 문장에 동사 자리는 하나뿐이야."],
      ["그러니까 I 뒤에는 언제나 am이 오는 거지?", "I 뒤에 like, have 같은 동사가 오면 am은 쉬어. I like coffee처럼."],
      ["그러니까 '을, 를'에 해당하는 영어 단어를 따로 넣는 거지?", "영어에는 '을, 를'이 없어. 동사 바로 뒤에 놓으면 그 자리가 '을, 를'이야."],
    ],
    toeic: { p: "토익 파트 5를 풀 때 가장 먼저 할 일은 '이 문장에 동사가 이미 있나?'를 보는 거야. 없으면 빈칸이 동사 자리야.", q: "The guests ___ two rooms.", ko: "그 손님들은 방 두 개가 필요해.", o: [["need", "문장에 동사가 없으니까 빈칸이 동사 자리야."], ["are need", "동사 자리는 하나야. are와 need를 같이 쓰지 않아."], ["are", "are만 쓰면 '손님들은 방 두 개다'라는 이상한 말이 돼."], ["many", "many는 '많은'이야. 동사 자리에는 못 와."]] },
  },
  8: {
    pic: { 1: "sone" },
    pair: { h: "-s를 붙일까, 말까?", A: ["-s", "주인공이 한 명, 하나일 때 (I와 you는 빼고)"], B: ["(없음)", "주인공이 I, you이거나 둘 이상일 때"], it: [
      ["Mina live___ here.", "미나는 여기 살아.", 0, "미나 한 명이니까 lives야."],
      ["The guests sleep___ at night.", "그 손님들은 밤에 자.", 1, "guests에 이미 -s가 있어. 여럿이면 동사는 그대로야."],
      ["He read___ a letter at night.", "그는 밤에 편지를 읽어.", 0, "He는 한 명이니까 reads야."],
      ["They want___ coffee.", "그들은 커피를 원해.", 1, "They는 여럿이니까 그대로 want야."],
      ["This room need___ a bed.", "이 방은 침대가 필요해.", 0, "사람이 아니어도 하나면 -s가 붙어."],
      ["You know___ my manager.", "너는 내 매니저를 알아.", 1, "you는 한 명이어도 -s를 안 붙여."],
    ] },
    own: [
      ["그러니까 주인공이 한 명이면 동사에 -s, 여럿이면 동사는 그대로인 거지?", "맞아. The guest needs, The guests need. s가 둘 중 한쪽에만 있어."],
      ["그러니까 주인공이 여럿이면 동사에도 -s를 붙이는 거지?", "반대야. 여럿이면 동사는 그대로고, 한 명일 때 동사에 -s가 붙어."],
      ["그러니까 is를 쓰고 동사에도 -s를 붙이는 거지?", "is와 needs를 같이 쓰지 않아. 동사 자리는 하나니까 needs만 써."],
    ],
    toeic: { p: "주인공이 하나인지 여럿인지 보고 동사 모양을 고르는 문제야. 뜻을 다 몰라도 주인공만 찾으면 풀 수 있어.", q: "The manager ___ lunch at the hotel.", ko: "그 매니저는 호텔에서 점심을 먹어.", o: [["eats", "The manager 한 명이니까 -s가 붙어."], ["eat", "한 명이면 eat에 -s가 필요해."], ["is eats", "동사 자리는 하나야. is와 eats를 같이 쓰지 않아."], ["are", "한 명이라 are도 아니고, '먹다'라는 뜻도 없어."]] },
  },
  9: {
    pair: { h: "don't일까, doesn't일까?", A: ["don't", "주인공이 I, you이거나 둘 이상일 때"], B: ["doesn't", "주인공이 한 명, 하나일 때"], it: [
      ["I ___ help him.", "나는 그를 안 도와.", 0, "I에는 don't야."],
      ["Mina ___ eat lunch.", "미나는 점심을 안 먹어.", 1, "미나 한 명이니까 doesn't야."],
      ["The guests ___ see me.", "그 손님들은 나를 못 봐.", 0, "guests는 여럿이니까 don't야."],
      ["This room ___ have a window.", "이 방에는 창문이 없어.", 1, "방 하나니까 doesn't야."],
      ["You ___ need money.", "너는 돈이 필요 없어.", 0, "you에는 don't야."],
      ["He ___ help her.", "그는 그녀를 안 도와.", 1, "He는 한 명이니까 doesn't야."],
    ] },
    own: [
      ["그러니까 -s는 does가 가져가서, 뒤에 오는 동사는 원래 모양인 거지?", "맞아. He likes가 He doesn't like가 돼. s는 한 번만 나와."],
      ["그러니까 한 명이면 doesn't 뒤의 동사에도 -s를 붙이는 거지?", "-s는 does가 이미 가져갔어. doesn't likes가 아니라 doesn't like야."],
      ["그러니까 '안 ~해'는 동사 앞에 not만 넣으면 되는 거지?", "not은 혼자 못 와. do나 does가 있어야 해. I don't like처럼."],
    ],
    toeic: { p: "do와 does를 고르는 것, 그리고 그 뒤에 원래 모양의 동사가 오는 것이 토익 파트 5에 나올 수 있어. 토익의 글은 don't보다 do not처럼 줄이지 않고 쓸 때가 많아.", q: "Sora ___ remember the room.", ko: "소라는 그 방을 기억 못 해.", o: [["does not", "소라 한 명이니까 does, 그 뒤에 not이 와."], ["do not", "한 명이면 do가 아니라 does야."], ["is not", "remember라는 동사가 있어서 is를 쓰지 않아."], ["not", "not 혼자는 못 와. does가 필요해."]] },
  },
  10: {
    pair: { h: "Do일까, Are일까?", A: ["Do", "뒤에 know, stay 같은 동사가 있을 때"], B: ["Are", "뒤에 상태, 이름, 장소만 있을 때"], it: [
      ["___ you know him?", "너는 그를 알아?", 0, "know가 동사니까 Do로 물어."],
      ["___ you late?", "너 늦었어?", 1, "late는 상태야. 동사가 없으니까 Are로 물어."],
      ["___ you stay here?", "너는 여기에 머물러?", 0, "stay가 동사야."],
      ["___ you a guest?", "너는 손님이야?", 1, "a guest는 동사가 아니야. Are로 물어."],
      ["___ they at home?", "그들은 집에 있어?", 1, "at home은 장소야. '있다'를 맡는 Are가 나와."],
      ["___ they finish early?", "그들은 일찍 끝내?", 0, "finish가 동사니까 Do야. early가 있어도 달라지지 않아."],
    ] },
    own: [
      ["그러니까 동사가 있으면 Do나 Does를, 없으면 am, is, are를 앞에 놓는 거지?", "맞아. 먼저 동사가 있는지 찾으면 절반은 끝나."],
      ["그러니까 물어볼 때는 전부 Are you로 시작하는 거지?", "동사가 있으면 Are를 못 써. Are you know?가 아니라 Do you know?야."],
      ["그러니까 Does로 물을 때도 동사에 -s를 붙이는 거지?", "-s는 Does가 가져갔어. Does he work?처럼 동사는 원래 모양이야."],
    ],
    toeic: { p: "When, Where, Why로 시작하는 질문은 토익 듣기 파트 2에 자주 나와. '언제'를 물었는데 '어디'로 답하는 보기가 함정이니까, 첫 단어를 꼭 잡아.", q: "When ___ the manager finish?", ko: "그 매니저는 언제 끝나?", o: [["does", "매니저 한 명이고 finish라는 동사가 있으니까 does야."], ["do", "한 명이면 do가 아니라 does야."], ["is", "finish라는 동사가 있어서 is로 묻지 않아."], ["are", "한 명이라 are도 아니고, 동사가 있어서 쓸 수도 없어."]] },
  },
};
for (const id in PLUS) if (H.lessons[id]) Object.assign(H.lessons[id], PLUS[id]);

// 미나의 일기: 특성으로 여는 뒷이야기. need = 이 방까지 마쳐야 읽을 수 있음(안 배운 말이 나오지 않게)
const DIARY = [
  { need: 3, t: "첫 번째 장", lines: [["I am Mina. This is my hotel.", "나는 미나. 여기는 내 호텔이야."], ["It is old, and it is very big.", "오래됐고, 아주 커."], ["Jun is new today. He is a student.", "준이 오늘 새로 왔어. 학생이야."], ["Daniel is my old friend.", "대니얼은 내 오랜 친구야."], ["Mr. Han is not okay today.", "한 씨가 오늘은 괜찮지 않아."], ["Room 60 is closed. It is closed, and it is open.", "60호는 닫혀 있어. 닫혀 있는데, 열려 있어."]] },
  { need: 5, t: "두 번째 장", lines: [["Where is Daniel? Is he in Room 60?", "대니얼은 어디에 있지? 60호에 있나?"], ["The man is not there. The bag is there.", "그 남자는 거기 없어. 그 가방은 거기 있어."], ["Mr. Han is at the desk. He is not happy.", "한 씨는 안내 자리에 있어. 기분이 안 좋아."], ["Who is Sora? Is she a guest?", "소라는 누구지? 손님이 맞나?"], ["My room key is not in my bag.", "내 방 열쇠가 내 가방 안에 없어."], ["Is it in Room 60?", "그게 60호에 있나?"]] },
  { need: 8, t: "세 번째 장", lines: [["I work here every day. I know every room.", "나는 여기서 매일 일해. 모든 방을 알아."], ["Sora wants the letters. Mr. Han wants the key.", "소라는 그 편지들을 원해. 한 씨는 그 열쇠를 원해."], ["Every night, Mr. Han goes to Room 60.", "매일 밤, 한 씨는 60호에 가."], ["He has a bag. Lunch is in the bag.", "그는 가방을 가지고 있어. 점심이 그 가방 안에 있어."], ["Who is hungry? Is it Daniel?", "누가 배고프지? 대니얼인가?"]] },
  { need: 10, t: "네 번째 장", lines: [["Now I see him. He is at the window.", "이제 그가 보여. 창가에 있어."], ["He remembers Sora, but he doesn't remember me.", "그는 소라를 기억하지만, 나를 기억 못 해."], ["Mr. Han knows why, but he doesn't speak.", "한 씨는 이유를 알지만, 말하지 않아."], ["Where does Daniel go in the morning?", "대니얼은 아침에 어디로 가지?"], ["I don't sleep now. I stay at the window.", "나는 이제 안 자. 창가에 머물러."]] },
];

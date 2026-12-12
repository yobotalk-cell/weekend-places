// 화면에서 내용을 바꿔 넣을 자리들
const regionsBox = document.querySelector("#regions");
const resultTitle = document.querySelector("#result-title");
const message = document.querySelector("#message");
const cards = document.querySelector("#cards");

// 태그를 만들고 글자와 class 를 넣어 주는 도우미
function make(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

function showMessage(text) {
  message.textContent = text;
  message.hidden = !text;
}

// 장소 하나를 카드 하나로 만들기
function makeCard(place) {
  const card = make("li", "card");
  const head = make("div", "card-head");
  head.append(make("h3", "", place.name), make("span", "stamp", place.kind));
  card.append(head, make("p", "", place.desc));

  // 웹 주소(http, https)일 때만 링크로 보여 주기
  if (/^https?:\/\//.test(place.source)) {
    const link = make("a", "", "더 알아보기");
    link.href = place.source;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", `${place.name} 더 알아보기 (새 탭)`);
    card.append(link);
  }
  return card;
}

// 고른 지역의 장소만 보여 주기
function showRegion(region, places) {
  for (const button of regionsBox.children) {
    button.setAttribute("aria-pressed", String(button.textContent === region));
  }
  const found = places.filter((place) => place.region === region);
  cards.replaceChildren(...found.map(makeCard));
  resultTitle.textContent = found.length
    ? `${region}에서 갈 만한 곳 ${found.length}곳`
    : `${region}에서 갈 만한 곳`;
  showMessage(found.length ? "" : `${region} 장소는 아직 준비 중이에요. 다른 지역을 먼저 둘러보세요.`);
}

// 시작: places.json 을 읽고 지역 버튼 만들기
async function start() {
  try {
    const response = await fetch("data/places.json", { cache: "no-cache" });
    if (!response.ok) throw new Error(`places.json 응답 코드 ${response.status}`);
    const { regions, places } = await response.json();

    for (const region of regions) {
      const button = make("button", "", region);
      button.type = "button";
      button.addEventListener("click", () => showRegion(region, places));
      regionsBox.append(button);
    }
    showRegion(regions[0], places);
  } catch (error) {
    console.error(error);
    resultTitle.textContent = "장소를 불러오지 못했어요";
    showMessage(
      location.protocol === "file:"
        ? "파일을 더블클릭해서 열면 장소를 읽을 수 없어요. 터미널의 이 폴더에서 python3 -m http.server 8000 을 실행하고 http://localhost:8000 으로 열어 주세요."
        : "data/places.json 파일이 있는지, 쉼표나 따옴표가 빠지지 않았는지 확인해 주세요."
    );
  }
}

start();

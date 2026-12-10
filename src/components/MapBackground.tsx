'use client';

import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, ZoomControl, useMap } from 'react-leaflet';
import L from 'leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import 'leaflet/dist/leaflet.css';
import 'leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css';
import 'leaflet-defaulticon-compatibility';

// 建立取得客製化圖示的函式，確保在客戶端才實例化
const getEarthToneIcon = () => {
    return L.divIcon({
        className: 'bg-transparent border-none',
        html: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#C86F52" stroke="#2F3E35" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width: 32px; height: 32px; filter: drop-shadow(0px 4px 4px rgba(0, 0, 0, 0.4)); transform: translate(-4px, -8px);"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3" fill="#F4F1EA"></circle></svg>`,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32],
    });
};

// 旅行地標；同一旅程的多個地點共用文章 slug。
const travelSpots = [
    {
        id: 50,
        name: '2026年 9月 14日 肯亞・納庫魯湖國家公園 Lake Nakuru',
        position: [-0.422096, 36.09087] as [number, number], // Kenya WRTI National Wildlife Database area/272
        description: '肯亞 Safari 的最後一站，搭船看湖景與鳥類，盤點差一隻集滿的非洲五霸與全員到齊的五醜。',
        slug: 'kenya-lake-nakuru-2026'
    },
    {
        id: 51,
        name: '2026年 9月 14日 納庫魯湖・The Cliff',
        position: [-0.368056, 36.056111] as [number, number], // The Cliff fact sheet: 0°22′5″S 36°3′22″E
        description: '工作人員清晨掀開面向湖景的帳篷布簾；第一次不用離開被窩，就能躺在床上看日出。',
        slug: 'kenya-lake-nakuru-2026'
    },
    {
        id: 48,
        name: '2026年 9月 11日 肯亞・馬塞馬拉 Masai Mara',
        position: [-1.460111, 35.172271] as [number, number], // Kenya WRTI National Wildlife Database area/280
        description: '近距離見證草原上的動物生存戰；清晨搭熱氣球迎接日出、見證空中求婚，再收藏兩場難忘的草原早餐。',
        slug: 'kenya-masai-mara-2026'
    },
    {
        id: 49,
        name: '2026年 9月 11日 馬塞馬拉・Sanctuary Olonana',
        position: [-1.240118, 35.034676] as [number, number], // Ecotourism Kenya: Sanctuary Olonana facility profile
        description: '連住三晚的河畔別墅，有泳池、專屬主廚與管家；伴著河馬鼾聲入睡，也收藏一家四口相聚的時光。',
        slug: 'kenya-masai-mara-2026'
    },
    {
        id: 46,
        name: '2026年 9月 9日 肯亞・奈瓦夏湖 Lake Naivasha',
        position: [-0.7667, 36.3500] as [number, number], // Key Biodiversity Areas site/6438
        description: '改搭小船展開水上獵遊，沿途遇見水鳥與河馬家族，還驚喜看到長頸鹿媽媽帶著小孩涉水上島。',
        slug: 'kenya-lake-naivasha-2026'
    },
    {
        id: 47,
        name: '2026年 9月 9日 奈瓦夏湖・新月島 Crescent Island',
        position: [-0.7770101, 36.4087495] as [number, number], // OSM way/1072030272, Nominatim representative point
        description: '登上新月島健行，長頸鹿、斑馬、河馬與黑斑羚就在不遠處自由活動；有動物相陪伴，一起走得非常開心。',
        slug: 'kenya-lake-naivasha-2026'
    },
    {
        id: 44,
        name: '2026年 9月 7日 肯亞・安博塞利國家公園 Amboseli',
        position: [-2.563584, 37.199699] as [number, number], // Kenya WRTI National Wildlife Database area/268
        description: '人生第一場 Safari：在吉利馬扎羅山景下尋找象群與野生動物，清晨登上 Observation Hill，收藏濕地與草原的遼闊風景。',
        slug: 'kenya-amboseli-2026'
    },
    {
        id: 45,
        name: '2026年 9月 7日 安博塞利・Tortilis Camp',
        position: [-2.683383, 37.180317] as [number, number], // Elewana: S 2°41′0.18″ E 37°10′49.14″
        description: '安博塞利 3 天 2 夜的野奢營地；長途顛簸與獵遊之後，回到 Tortilis Camp，被新鮮健康的餐點療癒。',
        slug: 'kenya-amboseli-2026'
    },
    {
        id: 41,
        name: '2026年 9月 15日 桑吉巴爾島：石頭城與 Park Hyatt Zanzibar',
        position: [-6.1625, 39.1861] as [number, number], // OSM way/355775330
        description: '告別肯亞 Safari，入住石頭城裡的 Park Hyatt Zanzibar，悠閒吃早餐，出門散步、吹海風、看夕陽。',
        slug: 'tanzania-zanzibar-2026'
    },
    {
        id: 42,
        name: '2026年 9月 15日 桑吉巴爾島：Freddie Mercury Museum',
        position: [-6.1622, 39.1878] as [number, number], // OSM node/4379274292
        description: '逛逛石頭城，參觀 Queen 皇后樂團主唱 Freddie Mercury 的紀念館。',
        slug: 'tanzania-zanzibar-2026'
    },
    {
        id: 43,
        name: '2026年 9月 15日 桑吉巴爾島：Prison Island 監獄島',
        position: [-6.1192, 39.1661] as [number, number], // OSM way/13366675 (Changuu)
        description: '拜訪巨型 Aldabra 象龜，一隻隻百歲起跳，讓我忍不住說：這根本是「長壽養生村」！',
        slug: 'tanzania-zanzibar-2026'
    },
    {
        id: 40,
        name: '2026年 9月 5日 肯亞・長頸鹿莊園 Giraffe Manor',
        position: [-1.3754, 36.7445] as [number, number], // OSM node/1078542346
        description: '等了兩年的圓夢之旅：入住 Karen Blixen Suite，清晨在陽台餵長頸鹿，再和牠們共享早餐時光。',
        slug: 'kenya-giraffe-manor-2026'
    },
    {
        id: 37,
        name: '2026年 6月 14日 西西里島：卡塔尼亞',
        position: [37.5024, 15.0874] as [number, number], // OSM relation/39230
        description: '從馬爾他搭渡輪來到西西里島，走訪聖阿加塔主教座堂、大象噴泉、魚市場、埃特納大道與貝里尼公園。',
        slug: 'sicily-2026'
    },
    {
        id: 38,
        name: '2026年 6月 14日 西西里島：埃特納活火山',
        position: [37.7510, 14.9940] as [number, number], // OSM node/58999222
        description: '搭纜車與越野巴士，再跟著導覽員健行到三千多公尺；在冷風與冰雹中，忍不住說：「幸好我有上來！」',
        slug: 'sicily-2026'
    },
    {
        id: 39,
        name: '2026年 6月 14日 西西里島：陶爾米納',
        position: [37.8512, 15.2830] as [number, number], // OSM relation/39384
        description: '火山健行後享用酒莊午餐與紅酒，傍晚來到陶爾米納，海景、火山、古城與美食一次擁有。',
        slug: 'sicily-2026'
    },
    {
        id: 36,
        name: '2026年 6月 9日 溫莎古堡 OBE 授勳典禮',
        position: [51.4838, -0.6040] as [number, number], // OSM way/23580556
        description: '陪伴先生參加由安妮公主親自授勳的 OBE 典禮，見證三十多年人生旅程中的重要里程碑。',
        slug: 'windsor-obe-2026'
    },
    {
        id: 31,
        name: '2026年 6月 10日 馬爾他遊誌：瓦萊塔',
        position: [35.8990, 14.5137] as [number, number], // OSM relation/7510580
        description: '入住 The Phoenicia Malta，漫步瓦萊塔古城、上巴拉卡花園與聖約翰副主教座堂，探索拉斯卡里斯作戰室。',
        slug: 'malta-2026'
    },
    {
        id: 32,
        name: '2026年 6月 10日 馬爾他遊誌：藍湖',
        position: [36.0140, 14.3234] as [number, number], // OSM node/3767235077
        description: '來到 Blue Lagoon，收藏地中海迷人的藍；拍完照，立刻搭船閃人！',
        slug: 'malta-2026'
    },
    {
        id: 33,
        name: '2026年 6月 10日 馬爾他遊誌：姆迪納',
        position: [35.8859, 14.4025] as [number, number], // OSM relation/7510549
        description: '走訪寂靜之城 Mdina，在千年古都感受中世紀氛圍，探訪《權力遊戲》的取景地。',
        slug: 'malta-2026'
    },
    {
        id: 34,
        name: '2026年 6月 10日 馬爾他遊誌：聖保羅地下墓穴',
        position: [35.8814, 14.3974] as [number, number], // OSM way/1350417862
        description: '走進 St Paul’s Catacombs，探索錯綜複雜、像地下迷宮的歷史遺跡。',
        slug: 'malta-2026'
    },
    {
        id: 35,
        name: '2026年 6月 10日 馬爾他遊誌：Marsaxlokk 魚市',
        position: [35.8418, 14.5448] as [number, number], // OSM relation/7510571
        description: '馬爾他最後一天，逛傳統假日魚市：海鮮多、漁船多、遊客更多！',
        slug: 'malta-2026'
    },
    {
        id: 1,
        name: '2026年 2月 東京近郊小旅行',
        position: [35.6895, 139.6917] as [number, number],
        description: '穿梭在下北澤的古著街與箱根的溫泉鄉，感受冬末初春的微寒與美好。',
        slug: 'tokyo-kanazawa-sawara-2026'
    },
    {
        id: 2,
        name: '2025年 9月 17日 洛磯山觀光火車之旅：賈斯珀',
        position: [52.8734, -118.0825] as [number, number], // 賈斯珀國家公園附近
        description: '從溫哥華經甘露抵達賈斯珀，欣賞洛磯山湖光山色，夜宿 Jasper Park Lodge，再繼續前往班夫。',
        slug: 'canada-rocky-mountaineer-2025'
    },
    {
        id: 29,
        name: '2025年 9月 17日 洛磯山觀光火車之旅：溫哥華',
        position: [49.2827, -123.1207] as [number, number], // Vancouver city centre
        description: '從溫哥華出發，搭乘 Rocky Mountaineer 金楓葉 GoldLeaf 車廂，展開兩天的洛磯山觀光火車之旅。',
        slug: 'canada-rocky-mountaineer-2025'
    },
    {
        id: 30,
        name: '2025年 9月 17日 洛磯山觀光火車之旅：甘露',
        position: [50.6745, -120.3273] as [number, number], // Kamloops city centre
        description: '火車旅程途經甘露 Kamloops，在全景玻璃車廂欣賞沿途山水，享受美食與貼心服務。',
        slug: 'canada-rocky-mountaineer-2025'
    },
    {
        id: 3,
        name: '2026年 3月 摩洛哥之旅',
        position: [31.7917, -7.0926] as [number, number],
        description: '從馬拉喀什的紅城迷宮到撒哈拉沙漠的星空，一場色彩斑斕的北非探險。',
        slug: '#' // 尚未撰寫的文章
    },
    {
        id: 4,
        name: '2024年 11月 日本九州七星列車之旅',
        position: [33.5902, 130.4017] as [number, number],
        description: '「夢幻鐵道之旅」搭乘日本九州七星豪華臥鋪列車，親身感受其極致服務與非凡魅力！',
        slug: 'kyushu-seven-stars-2024'
    },
    {
        id: 5,
        name: '2024年 9月 歐洲之旅：英國、荷蘭、比利時、盧森堡',
        position: [50.8503, 4.3517] as [number, number], // Brussels, Belgium
        description: '為期三週的歐洲行，從陪同女兒到劍橋大學報到開始，接續遊歷阿姆斯特丹的運河、布魯日的中世紀古城，以及小而美的盧森堡。',
        slug: 'benelux-2024'
    },
    {
        id: 7,
        name: '2024年 9月 歐洲之旅：第一站 英國劍橋',
        position: [52.2053, 0.1218] as [number, number], // Cambridge, UK
        description: '歐洲之旅的第一站，陪同女兒到劍橋大學報到，開啟這趟充滿感動與美麗的歐洲行。',
        slug: 'benelux-2024'
    },
    {
        id: 6,
        name: '2024年 9月 回到倫敦與女兒會合',
        position: [51.5074, -0.1278] as [number, number], // London, UK
        description: '第四站回到倫敦與女兒合體，週末快閃利物浦觀賞足球賽，並以美味的北京烤鴨為這趟歐洲行劃下完美句點。',
        slug: 'london-2024'
    },
    {
        id: 8,
        name: '2025年 6月 夏遊記｜東北海道釧路健行',
        position: [42.9848, 144.3816] as [number, number], // Kushiro, Hokkaido
        description: '飛向東北海道釧路，展開悠閒的市區散策，與各國健行團員相見歡，為一週的健行挑戰揭開序幕！',
        slug: 'hokkaido-kushiro-2025'
    },
    {
        id: 9,
        name: '2024年 5月 土耳其卡帕多奇亞與伊斯坦堡雙城遊記',
        position: [41.0082, 28.9784] as [number, number], // Istanbul, Turkey
        description: '橫跨歐亞大陸的國際級城市，超過 2,500 年歷史的文化薰陶，伊斯坦堡擁有融合歐亞特色的人文風情與無敵美景！',
        slug: 'turkey-istanbul-2024'
    },
    {
        id: 10,
        name: '2025年 1月 東京新春遊記',
        position: [35.6266, 139.7766] as [number, number], // Odaiba, Tokyo
        description: '東京新春旅遊記：為慶祝外甥考上名校，暢遊秋葉原、台場、富士電視台，與箱根溫泉小旅行，體驗溫馨滿滿的親情相聚。',
        slug: 'tokyo-2025'
    },
    {
        id: 11,
        name: '2025年 5月 春遊記《二》北歐二連發',
        position: [55.6761, 12.5683] as [number, number], // Copenhagen, Denmark
        description: '丹麥哥本哈根五天四夜，體驗各種代步神器探索市容，加上快閃瑞典馬爾默的悠閒時光！',
        slug: 'copenhagen-2025'
    },
    {
        id: 12,
        name: '2025年 5月 春遊記《三》瑞典斯德哥爾摩',
        position: [59.3293, 18.0686] as [number, number], // Stockholm, Sweden
        description: '搭乘跨國高鐵來到瑞典首都，參觀老城區、諾貝爾獎博物館、ABBA樂團博物館，感受北歐獨特魅力。',
        slug: 'stockholm-2025'
    },
    {
        id: 13,
        name: '2025年 7月 馬泰兩國三城：吉隆坡',
        position: [3.1390, 101.6869] as [number, number], // Kuala Lumpur
        description: '在吉隆坡萬豪酒店頂樓賞無敵夜景，搭乘市區觀光導覽車。',
        slug: 'malaysia-thailand-2025'
    },
    {
        id: 14,
        name: '2025年 7月 馬泰兩國三城：檳城',
        position: [5.4141, 100.3288] as [number, number], // Penang
        description: '在檳城體驗健康慢活一週，走訪壁畫街、藍屋與各種博物館，台語也能通！',
        slug: 'malaysia-thailand-2025'
    },
    {
        id: 15,
        name: '2025年 7月 馬泰兩國三城：曼谷',
        position: [13.7563, 100.5018] as [number, number], // Bangkok
        description: '在曼谷舊地重遊，騎滑板車深度探訪，還與退役師父對打泰拳！',
        slug: 'malaysia-thailand-2025'
    },
    {
        id: 16,
        name: '2024年 除夕與新春隨筆',
        position: [25.0330, 121.5654] as [number, number], // Taipei
        description: '珍惜與家人的過年時光，開啟空巢期的四處走透透。',
        slug: 'new-year-2024'
    },
    {
        id: 17,
        name: '2024年 2月 新春旅遊趣：橫濱',
        position: [35.4437, 139.6380] as [number, number], // Yokohama
        description: '走訪充滿異國情調的橫濱港灣，在空中花園展望台坐享 360 度無敵美景。',
        slug: 'japan-winter-2024'
    },
    {
        id: 18,
        name: '2024年 2月 新春旅遊趣：長野野澤溫泉',
        position: [36.9238, 138.4468] as [number, number], // Nagano
        description: '在長野飯山市雪屋體驗火鍋，接著前往野澤溫泉享受滑雪時光！',
        slug: 'japan-winter-2024'
    },
    {
        id: 19,
        name: '2025年 6月 札幌四天三夜自由行',
        position: [43.0618, 141.3545] as [number, number], // Sapporo
        description: '兼具現代感與自然風光的札幌，隨興探索貍小路、北海道大學與湯咖哩。',
        slug: 'sapporo-2025'
    },
    {
        id: 20,
        name: '2024年 5月 東歐四國之旅：斯洛維尼亞',
        position: [46.0569, 14.5058] as [number, number], // Ljubljana
        description: '走訪盧布安納、歐洲綠寶石布列德湖，以及全歐洲最大的鐘乳石洞。',
        slug: 'eastern-europe-2024'
    },
    {
        id: 21,
        name: '2024年 5月 東歐四國之旅：克羅埃西亞',
        position: [44.8654, 15.5820] as [number, number], // Plitvice Lakes
        description: '漫步在16湖國家公園的絕美奇景中，並探訪亞得里亞海岸五大古城。',
        slug: 'eastern-europe-2024'
    },
    {
        id: 22,
        name: '2024年 5月 東歐四國之旅：波士尼亞與赫塞哥維納',
        position: [43.8563, 18.4131] as [number, number], // Sarajevo
        description: '親臨歷史戰火下的薩拉耶佛與莫斯塔爾橋，感受豐富的文化多樣性。',
        slug: 'eastern-europe-2024'
    },
    {
        id: 23,
        name: '2024年 5月 東歐四國之旅：杜布羅尼克',
        position: [42.6507, 18.0944] as [number, number], // Dubrovnik
        description: '登上古城牆漫步，感受《權力遊戲》君臨城的壯麗拍攝地！',
        slug: 'eastern-europe-2024'
    },
    {
        id: 24,
        name: '2026年 3月 廣島與尾道自由行',
        position: [34.3853, 132.4553] as [number, number], // Hiroshima
        description: '來到廣島市，參訪和平紀念公園與宮島嚴島神社，並前往尾道市區觀光。',
        slug: 'japan-hiroshima-2026'
    },
    {
        id: 25,
        name: '2026年 3月 瀨戶內海島波海道騎行記',
        position: [34.4069, 133.2017] as [number, number], // Onomichi
        description: '與各國車友一同展開為期三天的島波海道騎乘之旅，欣賞壯麗的瀨戶內海風光。',
        slug: 'japan-shimanami-kaido-2026'
    },
    {
        id: 26,
        name: '2026年 4月 岡山倉敷美觀地區',
        position: [34.6551, 133.9195] as [number, number], // Okayama
        description: '岡山倉敷美觀地區漫步，以及神戶明石海峽大橋登高塔頂導覽體驗之旅。',
        slug: 'japan-okayama-kobe-2026'
    },
    {
        id: 27,
        name: '2026年 4月 神戶明石海峽登橋',
        position: [34.6901, 135.1955] as [number, number], // Kobe
        description: '神戶明石海峽大橋登高塔頂導覽體驗之旅，俯瞰壯麗的瀨戶內海。',
        slug: 'japan-okayama-kobe-2026'
    },
    {
        id: 28,
        name: '2023年 7月 日本青森輕旅行',
        position: [40.8222, 140.7474] as [number, number], // Aomori
        description: '走訪日本本州最北端青森縣，登八甲田山、漫步城倉大橋，體驗青森市區特有文化。',
        slug: 'japan-aomori-2023'
    }
];

// 小島旅程需要較近的視野，才能探索彼此相鄰的地點。
const tripFocusZoom: Record<string, number> = { 'malta-2026': 12, 'windsor-obe-2026': 10, 'sicily-2026': 10, 'kenya-giraffe-manor-2026': 12, 'kenya-amboseli-2026': 11, 'kenya-lake-naivasha-2026': 12, 'kenya-masai-mara-2026': 10, 'kenya-lake-nakuru-2026': 12, 'tanzania-zanzibar-2026': 13 };

// 處理地圖緩慢平移邏輯的子元件
function AnimatedMap() {
    const map = useMap();
    const requestRef = useRef<number | null>(null);

    useEffect(() => {
        map.attributionControl.setPrefix(false);

        // A trip link opens its stops together and keeps them in view while reading.
        const tripSlug = new URLSearchParams(window.location.search).get('trip');
        const tripStops = travelSpots.filter(spot => spot.slug !== '#' && spot.slug === tripSlug);
        if (tripStops.length > 0) {
            map.fitBounds(tripStops.map(spot => spot.position), {
                padding: [60, 100],
                maxZoom: tripFocusZoom[tripSlug || ''] ?? 5,
            });
            return;
        }

        let isInteracting = false;
        map.on('mousedown', () => { isInteracting = true; });
        map.on('touchstart', () => { isInteracting = true; });
        map.on('mouseup', () => { isInteracting = false; });
        map.on('touchend', () => { isInteracting = false; });

        const animateMap = () => {
            if (!isInteracting) {
                map.panBy([0.15, 0], { animate: false });
            }
            requestRef.current = requestAnimationFrame(animateMap);
        };

        requestRef.current = requestAnimationFrame(animateMap);

        return () => {
            if (requestRef.current) cancelAnimationFrame(requestRef.current);
            map.off('mousedown');
            map.off('touchstart');
            map.off('mouseup');
            map.off('touchend');
        };
    }, [map]);

    return null;
}

export default function MapBackground() {
    const tripSlug = new URLSearchParams(window.location.search).get('trip');
    const isTripFocused = travelSpots.some(spot => spot.slug !== '#' && spot.slug === tripSlug);

    return (
        <div className="absolute inset-0 z-0 bg-earth-ocean" data-focused-trip={isTripFocused}>
            <MapContainer
                center={[25, 65]}
                zoom={3}
                zoomControl={false}
                scrollWheelZoom={true}
                dragging={true}
                doubleClickZoom={true}
                className="h-full w-full cursor-grab active:cursor-grabbing [&_.leaflet-control-zoom_a]:w-11! [&_.leaflet-control-zoom_a]:h-11! [&_.leaflet-control-zoom_a]:leading-[44px]!"
            >
                <TileLayer
                    url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    maxZoom={19}
                />
                <ZoomControl position="bottomleft" zoomInTitle="放大地圖" zoomOutTitle="縮小地圖" />
                <AnimatedMap />

                {/* 渲染旅行地標 */}
                <MarkerClusterGroup chunkedLoading maxClusterRadius={30} showCoverageOnHover={false}>
                    {travelSpots.map(spot => (
                        <Marker key={spot.id} position={spot.position} title={spot.name} icon={getEarthToneIcon()}>
                            <Popup className="font-sans">
                                <div className="text-earth-text">
                                    <h3 className="font-serif font-bold text-lg mb-1 leading-snug">{spot.name}</h3>
                                    <p className="text-sm opacity-80 mt-2 leading-relaxed">{spot.description}</p>
                                    <div className="mt-4 text-right">
                                        {spot.slug !== '#' ? (
                                            <a href={`/posts/${spot.slug}`} className="inline-flex min-h-11 items-center rounded-full bg-earth-text px-4 text-sm font-medium text-earth-ocean! hover:bg-earth-text/90 transition-colors tracking-wider">
                                                閱讀旅誌
                                            </a>
                                        ) : (
                                            <span className="inline-block text-xs bg-gray-300 text-gray-500 px-4 py-2 rounded-full tracking-wider cursor-not-allowed">
                                                即將推出
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </Popup>
                        </Marker>
                    ))}
                </MarkerClusterGroup>

            </MapContainer>

            {/* 覆蓋層避免干擾滑鼠點擊 */}
            <div className="absolute inset-0 bg-earth-ocean mix-blend-multiply opacity-50 pointer-events-none" />
        </div>
    );
}

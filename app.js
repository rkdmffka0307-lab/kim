/**
 * app.js - 애플리케이션 진입점, 상태 관리 및 라우팅 (전역 표준 스크립트 버전)
 * 공주 역사 박물관 소장유물 온라인 감상 3D 아카이브
 */

// ==========================================================================
// 1. 초기 기본 데이터셋 정의 (수막새, 와당, 석수, 석조부재, 청자주전자)
// ==========================================================================
const DEFAULT_ARTIFACTS = [
    {
        id: "artifact-sumaksae-low",
        name: "8엽연화문와당 (수막새_low.obj)",
        category: "tiles",
        sno: "18-1",
        era: "백제 시대",
        color: "연화색 (연한 회분홍빛), 부분적인 흑색",
        material: "고운 기와 점토 (모래 다량 포함)",
        dimensions: "지름 15.5cm, 두께 3.4cm",
        region: "공산성 부근 백제 유적지",
        patterns: "8엽 연꽃무늬가 중앙에 대칭 배치됨, 씨방 내부 연자 7과, 가장자리 약간 파손",
        description: "공산성 부근에서 발굴된 백제 시대의 대표적인 수막새 기와입니다. 중앙에 여덟 장의 연꽃무늬(8엽 연화문)가 단아하고 부드럽게 조각되어 있으며 연꽃 씨앗(연자) 7개가 정교하게 표현되어 있습니다. 점토 입자가 고우며 가마 소성 시 균열을 방지하기 위해 굵은 모래가 고루 섞여 있습니다. 주연부 일부가 마모 및 파손된 흔적이 세월의 가치를 더해주며 백제 역사박물관의 대표 유물입니다.",
        glbUrl: "./수막새_low.obj",
        fileFormat: "obj",
        fileSize: "4.6 MB",
        isSample: true,
        hotspots: [
            {
                id: "hs-sumlow-1",
                position: "0.06m 0.15m 0.28m",
                normal: "0.22m 0.35m 0.91m",
                title: "중앙 연자부",
                content: "원형 씨방 속에 배치된 7개의 씨앗으로, 풍요와 재생을 상징하는 백제 불교 와전의 독특한 형태적 특징입니다."
            },
            {
                id: "hs-sumlow-2",
                position: "-0.32m -0.12m 0.18m",
                normal: "-0.81m -0.28m 0.51m",
                title: "주연 파손부",
                content: "기와가 결실된 부위로 고열에서 구워진 고대 황토 점토와 석영 입자의 물리적 태토를 눈으로 확인할 수 있습니다."
            }
        ]
    },
    {
        id: "artifact-wadang-stl",
        name: "백제 연화문 와당 (와당.stl)",
        category: "tiles",
        sno: "18-2",
        era: "백제 시대",
        color: "적갈색 점토 색조",
        material: "적색 점토 (와당 흙)",
        dimensions: "지름 14.8cm, 두께 3.0cm",
        region: "공주 금학동 사지",
        patterns: "두터운 외곽 테두리, 내부 6엽 연꽃 무늬, 균일한 수조",
        description: "공주 금학동 사지 주변에서 출토된 백제 시기의 적갈색 연화문 와당입니다. 기존의 8엽 와당에 비해 연꽃잎이 6개로 굵직하고 웅장하게 형상화된 것이 특징이며, 표면 유약 처리가 없이 고온에서 견고하게 구워졌습니다. 고해상도 STL 포맷으로 디지털 보존되어 기와의 기하학적 굴곡 깊이와 성형 시의 미세한 점토 결을 정밀 입체 분석할 수 있습니다.",
        glbUrl: "./와당.stl",
        fileFormat: "stl",
        fileSize: "174 MB",
        isSample: true,
        hotspots: [
            {
                id: "hs-wadang-1",
                position: "0.0m 0.1m 0.05m",
                normal: "0.0m 0.2m 0.98m",
                title: "6엽 연꽃 무늬",
                content: "두텁고 대칭이 잘 맞는 6개의 양각 연꽃잎으로 웅진 백제 중기의 단단한 조형미를 대변합니다."
            }
        ]
    },
    {
        id: "artifact-seoksu-obj",
        name: "무령왕릉 석수 (Seoksu_Finn.obj)",
        category: "buddhist",
        sno: "국보 제162호",
        era: "백제 시대 (525년경)",
        color: "어두운 회갈색 섬록암 석재",
        material: "각섬석 화강암/섬록암 계열 돌",
        dimensions: "높이 30.0cm, 길이 47.3cm, 너비 22.0cm",
        region: "공주 무령왕릉 연도(널길) 중앙",
        patterns: "머리에 뿔이 있고 몸통에 날개 모양 갈기가 새겨진 상상의 짐승(진묘수)",
        description: "백제 25대 무령왕릉의 무덤 입구에서 발견되어 무덤을 수호하던 상상의 동물 석상(진묘수)으로 국보 제162호로 지정되어 있습니다. 머리에는 철제 뿔이 꽂혀 있고, 등에는 융기된 척추와 몸통 측면의 양각 날개 모양 갈기 무늬가 특징적입니다. 고고학 연구의 영구 보존을 위해 수억 개의 고밀도 삼각면으로 3D 스캔되었습니다.",
        glbUrl: "./Seoksu_Finn.obj",
        fileFormat: "obj",
        fileSize: "1.78 GB",
        isSample: true,
        hotspots: [
            {
                id: "hs-seoksu-1",
                position: "0.0m 0.15m 0.2m",
                normal: "0.0m 0.8m 0.6m",
                title: "머리 철제 나뭇가지 뿔",
                content: "무덤 도굴과 악귀를 막기 위해 철제로 만들어져 머리 정수리에 꽂혀 있는 뿔 모양 장식 부위입니다."
            },
            {
                id: "hs-seoksu-2",
                position: "0.1m 0.0m -0.1m",
                normal: "0.9m 0.1m -0.3m",
                title: "양각 날개 갈기",
                content: "상서로운 짐승으로서 하늘과 땅을 연결함을 상징하는 양각 조각 날개 무늬입니다."
            }
        ]
    },
    {
        id: "artifact-159-obj",
        name: "조선 석조 건축 부재 (159_1.obj)",
        category: "conservation",
        sno: "159-1",
        era: "조선 시대 추정",
        color: "풍화된 회백색 화강암",
        material: "화강암 석재",
        dimensions: "높이 85.0cm, 폭 120.0cm, 깊이 45.0cm",
        region: "공주 읍성 성벽 부근 수습",
        patterns: "직각형 결구 홈, 표면에 정을 쪼아 다듬은 미세 흔적",
        description: "공주 읍성 및 옛 관아 건물터 부근에서 수습된 대형 석조 건축 결구용 부재입니다. 하중을 지탱하고 벽체 돌들을 단단히 물리기 위해 정교하게 직각으로 파내어 결구 구멍을 낸 흔적이 온전히 보존되어 있습니다. 돌 표면에 풍화 흔적과 다듬은 정자국 흔적이 고스란히 스캔 데이터에 담겨 조선 전기 돌다듬기 기술 연구에 중요 자료입니다.",
        glbUrl: "./159_1.obj",
        fileFormat: "obj",
        fileSize: "3.30 GB",
        isSample: true,
        hotspots: [
            {
                id: "hs-stone-1",
                position: "0.0m 0.2m 0.0m",
                normal: "0.0m 1.0m 0.0m",
                title: "결구 홈 부위",
                content: "다른 석조 기둥이나 보를 결합하기 위해 정교하게 수직으로 깎아낸 맞물림 홈 흔적입니다."
            }
        ]
    },
    {
        id: "artifact-teapot",
        name: "청자 주전자 (靑瓷酒煎子)",
        category: "ceramics",
        sno: "81",
        era: "고려시대 추정",
        color: "은은한 녹청색의 청자 유약",
        material: "청자 점토, 규사 유약",
        dimensions: "높이 16.1cm, 굽지름 9.6cm, 구경 3.27cm",
        region: "공주 탄천면 성리 고려 가마터",
        patterns: "계란형(난형) 몸체, 뚜껑을 받치기 위한 구연부 받침, 긴 추출구(주둥이), 손잡이 유실부",
        description: "녹청색의 유약이 은은하게 감도는 고려시대 청자 주전자입니다. 계란 형태(난형)의 균형 잡힌 동체부와 길게 뻗은 추출구의 우아함이 특징적입니다. 구연부에는 동심원 형태의 뚜껑 안착 받침이 정교하게 조각되어 있으며 손잡이 유실 흔적이 남아 있습니다. 모바일 AR 배치를 통해 실제 테이블 위에 1:1 크기로 띄워 감상하기 적절합니다.",
        glbUrl: "https://modelviewer.dev/shared-assets/models/glTF-Sample-Assets/Models/WaterBottle/glTF-Binary/WaterBottle.glb",
        fileFormat: "glb",
        fileSize: "1.2 MB",
        isSample: true,
        hotspots: [
            {
                id: "hs-teapot-1",
                position: "-0.01m 0.08m 0.03m",
                normal: "-0.37m 0.81m 0.44m",
                title: "구연 뚜껑 안착대",
                content: "뚜껑을 안정적으로 덮을 수 있도록 동심원 형태로 턱을 깎아 만든 좁은 입구 부위입니다."
            }
        ]
    }
];

// ==========================================================================
// 2. IndexedDB 지원 라이브러리 (대용량 GLB 바이너리 데이터 로컬 저장용)
// ==========================================================================
const DB_NAME = "GongjuHeritageDB";
const STORE_NAME = "glbFiles";
let db = null;

function initIndexedDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, 1);
        
        request.onupgradeneeded = function(e) {
            const database = e.target.result;
            if (!database.objectStoreNames.contains(STORE_NAME)) {
                database.createObjectStore(STORE_NAME);
            }
        };
        
        request.onsuccess = function(e) {
            db = e.target.result;
            resolve(db);
        };
        
        request.onerror = function(e) {
            console.error("IndexedDB 초기화 에러:", e.target.error);
            reject(e.target.error);
        };
    });
}

// IndexedDB에 GLB 블롭(Blob) 저장
function saveGLBFile(id, blob) {
    return new Promise((resolve, reject) => {
        if (!db) return reject("데이터베이스가 초기화되지 않았습니다.");
        
        const transaction = db.transaction([STORE_NAME], "readwrite");
        const store = transaction.objectStore(STORE_NAME);
        const request = store.put(blob, id);
        
        request.onsuccess = function() {
            resolve(true);
        };
        
        request.onerror = function(e) {
            reject(e.target.error);
        };
    });
}

// IndexedDB에서 GLB 블롭 조회 및 Blob URL 생성
function getGLBFileUrl(id) {
    return new Promise((resolve) => {
        if (!db) return resolve(null);
        
        const transaction = db.transaction([STORE_NAME], "readonly");
        const store = transaction.objectStore(STORE_NAME);
        const request = store.get(id);
        
        request.onsuccess = function(e) {
            const blob = e.target.result;
            if (blob) {
                const blobUrl = URL.createObjectURL(blob);
                resolve(blobUrl);
            } else {
                resolve(null);
            }
        };
        
        request.onerror = function() {
            resolve(null);
        };
    });
}

// IndexedDB에서 GLB 삭제
function deleteGLBFile(id) {
    return new Promise((resolve) => {
        if (!db) return resolve(false);
        const transaction = db.transaction([STORE_NAME], "readwrite");
        const store = transaction.objectStore(STORE_NAME);
        const request = store.delete(id);
        request.onsuccess = () => resolve(true);
        request.onerror = () => resolve(false);
    });
}

// ==========================================================================
// 3. 상태 관리 (State Management)
// ==========================================================================
const state = {
    artifacts: [],
    currentArtifact: null,
    
    // 유물 정보 로드
    loadState() {
        const localData = localStorage.getItem("gongju_artifacts");
        if (localData) {
            this.artifacts = JSON.parse(localData);
            
            // 기존 데이터가 신규 유물 리스트(4종 추가) 규격을 가지고 있는지 검증 후 자동 보강
            if (this.artifacts.length < DEFAULT_ARTIFACTS.length) {
                this.artifacts = [...DEFAULT_ARTIFACTS];
                this.saveState();
            }
        } else {
            this.artifacts = [...DEFAULT_ARTIFACTS];
            this.saveState();
        }
    },
    
    // 유물 정보 저장
    saveState() {
        localStorage.setItem("gongju_artifacts", JSON.stringify(this.artifacts));
    },
    
    // 유물 등록
    async addArtifact(newArtifact, fileBlob) {
        this.artifacts.push(newArtifact);
        this.saveState();
        
        if (fileBlob) {
            try {
                await saveGLBFile(newArtifact.id, fileBlob);
            } catch (err) {
                console.error("3D 파일 로컬 데이터베이스 저장 실패:", err);
            }
        }
    },
    
    // 유물 수정
    updateArtifact(id, updatedFields) {
        const index = this.artifacts.findIndex(a => a.id === id);
        if (index !== -1) {
            this.artifacts[index] = { ...this.artifacts[index], ...updatedFields };
            this.saveState();
            
            // 현재 작업중인 유물이면 동기화
            if (this.currentArtifact && this.currentArtifact.id === id) {
                this.currentArtifact = this.artifacts[index];
            }
            return true;
        }
        return false;
    },
    
    // 유물 삭제
    async deleteArtifact(id) {
        this.artifacts = this.artifacts.filter(a => a.id !== id);
        this.saveState();
        await deleteGLBFile(id);
    }
};

// ==========================================================================
// 4. 가상 라우터 (SPA Hash Router)
// ==========================================================================
async function router() {
    const hash = window.location.hash || "#home";
    const pages = document.querySelectorAll(".app-page");
    const activeHeaderLinks = document.querySelectorAll(".nav-menu .menu-link");
    
    // 1. 페이지 전체 숨김
    pages.forEach(p => p.classList.remove("active"));
    
    // 2. 헤더 액티브 클래스 초기화
    activeHeaderLinks.forEach(link => link.classList.remove("active-menu-highlight"));

    // 3. 해시 파싱
    let pageId = "#home";
    let queryParams = {};
    
    if (hash.includes("?")) {
        const parts = hash.split("?");
        pageId = parts[0];
        const rawParams = parts[1].split("&");
        rawParams.forEach(p => {
            const kv = p.split("=");
            queryParams[kv[0]] = decodeURIComponent(kv[1]);
        });
    } else {
        pageId = hash;
    }

    // 4. 라우팅 매핑
    if (pageId === "#home") {
        document.getElementById("page-home").classList.add("active");
        if (window.clearViewer) window.clearViewer();
    } 
    else if (pageId === "#list") {
        document.getElementById("page-list").classList.add("active");
        
        // 헤더 메뉴 강조
        const listLink = document.querySelector('a[href="#list"]');
        if (listLink) listLink.classList.add("active-menu-highlight");
        
        // 카테고리 필터값 전달
        const categoryFilter = queryParams.cat || "";
        if (window.renderArtifactList) window.renderArtifactList(categoryFilter);
        if (window.clearViewer) window.clearViewer();
    } 
    else if (pageId === "#detail") {
        const artifactId = queryParams.id;
        const targetArtifact = state.artifacts.find(a => a.id === artifactId);
        
        if (targetArtifact) {
            state.currentArtifact = targetArtifact;
            document.getElementById("page-detail").classList.add("active");
            
            // 3D 뷰어 및 메타데이터 정보 갱신
            if (window.updateDetailPage) window.updateDetailPage(targetArtifact);
            
            // 3D 파일 소스 결정
            let glbSrc = targetArtifact.glbUrl;
            
            // 커스텀 업로드 유물일 경우 IndexedDB의 Blob 가져오기
            if (!targetArtifact.isSample) {
                const localUrl = await getGLBFileUrl(targetArtifact.id);
                if (localUrl) {
                    glbSrc = localUrl;
                }
            }
            
            // 3D 파일 로딩 실행
            if (window.loadModel) {
                window.loadModel(
                    glbSrc, 
                    targetArtifact.hotspots || [], 
                    targetArtifact.fileFormat || 'glb', 
                    targetArtifact.fileSize || '', 
                    targetArtifact.name
                );
            }
        } else {
            // 존재하지 않는 유물이면 리스트로 튕김
            window.location.hash = "#list";
        }
    } else {
        document.getElementById("page-home").classList.add("active");
        if (window.clearViewer) window.clearViewer();
    }

    // 페이지 이동 시 상단으로 스크롤
    window.scrollTo({ top: 0, behavior: 'instant' });
    
    // Lucide 아이콘 재생성
    if (window.lucide) {
        window.lucide.createIcons();
    }
}

// ==========================================================================
// 5. 전역 스페이스 매핑 (다른 스크립트에서 참조 가능하도록)
// ==========================================================================
window.state = state;
window.saveGLBFile = saveGLBFile;
window.getGLBFileUrl = getGLBFileUrl;
window.deleteGLBFile = deleteGLBFile;
window.router = router;

// ==========================================================================
// 6. 초기화 및 이벤트 리스너
// ==========================================================================
window.addEventListener("DOMContentLoaded", async () => {
    // 1. IndexedDB 연결
    try {
        await initIndexedDB();
    } catch (err) {
        console.error("IndexedDB 연결 실패:", err);
    }
    
    // 2. 상태(로컬스토리지) 로드
    state.loadState();
    
    // 3. UI 및 뷰어 엔진 초기화
    if (window.initViewer) window.initViewer();
    if (window.initUI) window.initUI();
    
    // 4. 최초 라우팅 실행 및 해시 변경 감지
    router();
    window.addEventListener("hashchange", router);
});

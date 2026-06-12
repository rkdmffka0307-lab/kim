/**
 * ui.js - 인터랙티브 DOM 바인딩, 페이지 렌더링 및 모달 제어
 */

// ES Module imports removed for local file:// compatibility

// 파일 업로드 캐시 보관 변수
let selectedFileBlob = null;

function initUI() {
    // ==========================================================================
    // 1. 네비게이션 및 모바일 메뉴 제어
    // ==========================================================================
    const mobileMenuBtn = document.getElementById("mobile-menu-btn");
    const mobileDrawer = document.getElementById("mobile-drawer");
    const drawerCloseBtn = document.getElementById("drawer-close-btn");
    const drawerOverlay = document.getElementById("drawer-overlay");
    
    function toggleDrawer(open) {
        mobileDrawer.classList.toggle("open", open);
        drawerOverlay.classList.toggle("open", open);
    }
    
    if (mobileMenuBtn) mobileMenuBtn.addEventListener("click", () => toggleDrawer(true));
    if (drawerCloseBtn) drawerCloseBtn.addEventListener("click", () => toggleDrawer(false));
    if (drawerOverlay) drawerOverlay.addEventListener("click", () => toggleDrawer(false));
    
    // 모바일 드로워 내 링크 클릭 시 닫기
    const drawerLinks = document.querySelectorAll(".mobile-drawer a");
    drawerLinks.forEach(link => {
        link.addEventListener("click", () => toggleDrawer(false));
    });

    // ==========================================================================
    // 2. 메인 페이지 검색/필터 위젯 및 태그 이벤트 바인딩
    // ==========================================================================
    const homeSearchSubmit = document.getElementById("home-search-submit");
    const homeFilterReset = document.getElementById("home-filter-reset");
    
    if (homeSearchSubmit) {
        homeSearchSubmit.addEventListener("click", executeHomeSearch);
    }
    
    if (homeFilterReset) {
        homeFilterReset.addEventListener("click", () => {
            document.getElementById("filter-type").value = "";
            document.getElementById("filter-region").value = "";
            document.getElementById("filter-era").value = "";
            document.getElementById("home-search-input").value = "";
        });
    }

    // 추천 해시태그 클릭 시 목록 페이지로 검색 연동
    const tagButtons = document.querySelectorAll(".hashtag-container .tag-btn");
    tagButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const keyword = btn.getAttribute("data-tag");
            window.location.hash = `#list?q=${encodeURIComponent(keyword)}`;
        });
    });

    // 메인 카테고리 카드 클릭 시 대표 유물 상세 3D 뷰어로 직접 연동
    const categoryCards = document.querySelectorAll(".category-grid .category-card");
    categoryCards.forEach(card => {
        card.addEventListener("click", () => {
            const cat = card.getAttribute("data-cat");
            if (cat === "tiles") {
                window.location.hash = "#detail?id=artifact-sumaksae-low";
            } else if (cat === "ceramics") {
                window.location.hash = "#detail?id=artifact-teapot";
            } else if (cat === "buddhist") {
                window.location.hash = "#detail?id=artifact-seoksu-obj";
            } else if (cat === "conservation") {
                window.location.hash = "#detail?id=artifact-159-obj";
            } else {
                window.location.hash = `#list?cat=${cat}`;
            }
        });
    });

    // ==========================================================================
    // 3. 유물 목록 페이지 실시간 검색/필터 바인딩
    // ==========================================================================
    const listSearchInput = document.getElementById("list-search-input");
    const listFilterCategory = document.getElementById("list-filter-category");
    const listFilterEra = document.getElementById("list-filter-era");
    
    if (listSearchInput) listSearchInput.addEventListener("input", filterList);
    if (listFilterCategory) listFilterCategory.addEventListener("change", filterList);
    if (listFilterEra) listFilterEra.addEventListener("change", filterList);

    // ==========================================================================
    // 4. 신규 유물 등록 모달 제어 및 드래그 앤 드롭
    // ==========================================================================
    const openUploadBtn = document.getElementById("open-upload-modal-btn");
    const uploadModal = document.getElementById("upload-modal");
    const closeUploadBtn = document.getElementById("upload-modal-close-btn");
    const cancelUploadBtn = document.getElementById("upload-modal-cancel-btn");
    const dropZone = document.getElementById("file-drop-zone");
    const fileInput = document.getElementById("u-file");
    const selectedFileText = document.getElementById("selected-file-name");
    const uploadForm = document.getElementById("upload-artifact-form");

    if (openUploadBtn) {
        openUploadBtn.addEventListener("click", () => {
            uploadForm.reset();
            selectedFileBlob = null;
            if (selectedFileText) selectedFileText.style.display = "none";
            uploadModal.classList.add("open");
        });
    }

    const closeUploadModal = () => uploadModal.classList.remove("open");
    if (closeUploadBtn) closeUploadBtn.addEventListener("click", closeUploadModal);
    if (cancelUploadBtn) cancelUploadBtn.addEventListener("click", closeUploadModal);

    // 드래그 앤 드롭 파일 로드 이벤트
    if (dropZone && fileInput) {
        dropZone.addEventListener("dragover", (e) => {
            e.preventDefault();
            dropZone.classList.add("dragover");
        });

        dropZone.addEventListener("dragleave", () => {
            dropZone.classList.remove("dragover");
        });

        dropZone.addEventListener("drop", (e) => {
            e.preventDefault();
            dropZone.classList.remove("dragover");
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                handleFileSelect(files[0]);
            }
        });

        dropZone.addEventListener("click", () => fileInput.click());
        fileInput.addEventListener("change", (e) => {
            if (e.target.files.length > 0) {
                handleFileSelect(e.target.files[0]);
            }
        });
    }

    function handleFileSelect(file) {
        if (!file.name.endsWith(".glb")) {
            alert("죄송합니다. 문화유산 3D 모델 데이터는 '.glb' 확장자 파일만 등록 가능합니다.");
            return;
        }
        selectedFileBlob = file;
        if (selectedFileText) {
            const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
            selectedFileText.querySelector("span").textContent = `${file.name} (${sizeMb} MB)`;
            selectedFileText.style.display = "flex";
        }
    }

    // 신규 유물 등록 폼 서브밋
    if (uploadForm) {
        uploadForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            if (!selectedFileBlob) {
                alert("반드시 스캔된 GLB 3D 파일을 함께 등록해주셔야 합니다.");
                return;
            }

            const newId = `artifact-${Date.now()}`;
            const newArtifact = {
                id: newId,
                name: document.getElementById("u-name").value,
                category: document.getElementById("u-category").value,
                sno: document.getElementById("u-sno").value,
                era: document.getElementById("u-era").value,
                color: document.getElementById("u-color").value || "확인 불가",
                material: document.getElementById("u-material").value || "점토",
                dimensions: document.getElementById("u-dimensions").value || "측정 필요",
                region: document.getElementById("u-region").value || "공주 일대",
                patterns: document.getElementById("u-patterns").value || "해당 없음",
                description: document.getElementById("u-description").value || "유물 정보 준비 중",
                isSample: false,
                glbUrl: "", // 로컬 바이너리이므로 공란 (IndexedDB에 ID 매핑 저장)
                hotspots: []
            };

            // 상태에 저장
            await window.state.addArtifact(newArtifact, selectedFileBlob);
            alert("공주 역사 박물관 소장유물 데이터베이스에 성공적으로 추가되었습니다.");
            closeUploadModal();
            
            // 목록 페이지 강제 리프레시 및 해시 이동
            window.location.hash = "#list";
            renderArtifactList();
        });
    }

    // ==========================================================================
    // 5. 상세 페이지 탭 컨트롤
    // ==========================================================================
    const tabLinks = document.querySelectorAll(".tabs-nav .tab-link");
    tabLinks.forEach(link => {
        link.addEventListener("click", () => {
            const tabId = link.getAttribute("data-tab");
            
            // 링크 활성화
            tabLinks.forEach(l => l.classList.remove("active"));
            link.classList.add("active");
            
            // 콘텐츠 스위칭
            const contents = document.querySelectorAll(".info-side .tab-content");
            contents.forEach(c => c.classList.remove("active"));
            document.getElementById(tabId).classList.add("active");
        });
    });

    // 상세 메타데이터 편집 저장 서브밋
    const metadataForm = document.getElementById("detail-metadata-form");
    if (metadataForm) {
        metadataForm.addEventListener("submit", (e) => {
            e.preventDefault();
            if (!window.state.currentArtifact) return;

            const updatedFields = {
                name: document.getElementById("m-name").value,
                sno: document.getElementById("m-sno").value,
                era: document.getElementById("m-era").value,
                color: document.getElementById("m-color").value,
                material: document.getElementById("m-material").value,
                dimensions: document.getElementById("m-dimensions").value,
                region: document.getElementById("m-region").value,
                patterns: document.getElementById("m-patterns").value,
                description: document.getElementById("m-description").value
            };

            window.state.updateArtifact(window.state.currentArtifact.id, updatedFields);
            
            // 전시 라벨 탭 카드 갱신
            updateCaptionCard(window.state.currentArtifact);
            alert("유물의 메타데이터 큐레이팅 정보가 영구적으로 수정되었습니다.");
        });
    }

    // 전시용 라벨 인쇄 버튼
    const printLabelBtn = document.getElementById("btn-print-label");
    if (printLabelBtn) {
        printLabelBtn.addEventListener("click", () => {
            window.print();
        });
    }

    // ==========================================================================
    // 6. 어노테이션 핫스팟 모달 저장
    // ==========================================================================
    const hotspotForm = document.getElementById("hotspot-edit-form");
    const hotspotModal = document.getElementById("hotspot-edit-modal");
    const closeHotspotBtn = document.getElementById("hotspot-modal-close-btn");
    const cancelHotspotBtn = document.getElementById("hotspot-modal-cancel-btn");

    const closeHotspotModal = () => hotspotModal.classList.remove("open");
    if (closeHotspotBtn) closeHotspotBtn.addEventListener("click", closeHotspotModal);
    if (cancelHotspotBtn) cancelHotspotBtn.addEventListener("click", closeHotspotModal);

    if (hotspotForm) {
        hotspotForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const title = document.getElementById("h-title").value;
            const content = document.getElementById("h-content").value;
            const position = document.getElementById("h-position").value;
            const normal = document.getElementById("h-normal").value;

            window.saveNewHotspot(title, content, position, normal);
            closeHotspotModal();
        });
    }

    // 큐레이터 모드 버튼 바인딩 (주석 모드 / 가상 자 측정 모드 토글)
    const btnModeHotspot = document.getElementById("btn-mode-hotspot");
    const btnModeMeasure = document.getElementById("btn-mode-measure");

    if (btnModeHotspot) {
        btnModeHotspot.addEventListener("click", () => {
            if (window.currentMode === "hotspot") {
                window.setMode("normal");
            } else {
                window.setMode("hotspot");
                alert("3D 유물 화면 위에서 주석을 달고 싶은 표면 부위를 마우스로 직접 클릭하세요.");
            }
        });
    }

    if (btnModeMeasure) {
        btnModeMeasure.addEventListener("click", () => {
            if (window.currentMode === "measure") {
                window.setMode("normal");
            } else {
                window.setMode("measure");
                alert("실제 유물 크기를 가상 측정합니다. 3D 모델의 시작점(A)과 끝점(B)을 연속으로 클릭하세요.");
            }
        });
    }

    // 측정 초기화 단추
    const btnClearMeasure = document.getElementById("btn-clear-measure");
    if (btnClearMeasure) {
        btnClearMeasure.addEventListener("click", window.clearMeasurements);
    }
}


// ==========================================================================
// 메인 홈 화면 검색 제어
// ==========================================================================
function executeHomeSearch() {
    const keyword = document.getElementById("home-search-input").value.trim();
    const type = document.getElementById("filter-type").value;
    const region = document.getElementById("filter-region").value;
    const era = document.getElementById("filter-era").value;
    
    // 쿼리 매개변수로 조합하여 해시 라우터로 전달
    let hashUrl = "#list?";
    const params = [];
    
    if (keyword) params.push(`q=${encodeURIComponent(keyword)}`);
    if (type) params.push(`type=${encodeURIComponent(type)}`);
    if (region) params.push(`reg=${encodeURIComponent(region)}`);
    if (era) params.push(`era=${encodeURIComponent(era)}`);
    
    hashUrl += params.join("&");
    window.location.hash = hashUrl;
}


// ==========================================================================
// 목록 페이지 유물 리스트 렌더링
// ==========================================================================
function renderArtifactList(catFilter = "") {
    const gridContainer = document.getElementById("artifact-grid-container");
    if (!gridContainer) return;

    // 카테고리 필터링 사전 동기화
    if (catFilter) {
        document.getElementById("list-filter-category").value = catFilter;
    }

    filterList();
}

// 실시간 클라이언트 사이드 검색 및 필터 필터링 로직
function filterList() {
    const gridContainer = document.getElementById("artifact-grid-container");
    if (!gridContainer) return;

    // 필터 입력값 획득
    const searchVal = document.getElementById("list-search-input").value.toLowerCase();
    const catVal = document.getElementById("list-filter-category").value;
    const eraVal = document.getElementById("list-filter-era").value;

    // 메인 홈 위젯 전송값 수신 파싱 (URL 해시 기준 보조 로직)
    const hash = window.location.hash;
    let homeKeyword = "";
    let homeType = "";
    let homeRegion = "";
    let homeEra = "";
    
    if (hash.includes("?")) {
        const query = hash.split("?")[1];
        const params = new URLSearchParams(query);
        homeKeyword = params.get("q") || "";
        homeType = params.get("type") || "";
        homeRegion = params.get("reg") || "";
        homeEra = params.get("era") || "";
    }

    // 매칭 필터링 실행
    const filtered = window.state.artifacts.filter(art => {
        // 분류 필터링 (tiles, ceramics...)
        const activeCat = catVal || (hash.includes("cat=") ? hash.split("cat=")[1].split("&")[0] : "");
        if (activeCat && art.category !== activeCat) return false;

        // 시대 필터링
        const activeEra = eraVal || homeEra;
        if (activeEra && !art.era.includes(activeEra)) return false;

        // 지정종목 필터링 (메인 홈 검색 연동)
        if (homeType) {
            if (homeType === "국보" && !art.name.includes("국보") && !art.description.includes("국보")) return false;
            if (homeType === "보물" && !art.name.includes("보물") && !art.description.includes("보물")) return false;
            if (homeType === "비지정" && (art.name.includes("국보") || art.name.includes("보물"))) return false;
        }

        // 출토지역 필터링 (메인 홈 검색 연동)
        if (homeRegion && !art.region.includes(homeRegion) && !art.description.includes(homeRegion)) return false;

        // 검색어 필터링 (유물 명칭 + 설명 + 재질 + 시대)
        const activeKeyword = searchVal || homeKeyword.toLowerCase();
        if (activeKeyword) {
            const matchesName = art.name.toLowerCase().includes(activeKeyword);
            const matchesDesc = art.description.toLowerCase().includes(activeKeyword);
            const matchesMaterial = art.material.toLowerCase().includes(activeKeyword);
            const matchesEra = art.era.toLowerCase().includes(activeKeyword);
            const matchesRegion = art.region.toLowerCase().includes(activeKeyword);
            
            if (!matchesName && !matchesDesc && !matchesMaterial && !matchesEra && !matchesRegion) {
                return false;
            }
        }

        return true;
    });

    // 갯수 표시 갱신
    const statusText = document.getElementById("filter-status-text");
    if (statusText) {
        statusText.innerHTML = `검색 필터 결과 총 <span>${filtered.length}</span>건의 소장유물이 표시 중입니다.`;
    }

    // 카드 그리드 드로잉
    gridContainer.innerHTML = "";
    
    if (filtered.length === 0) {
        gridContainer.innerHTML = `
            <div class="empty-list-wrapper span-2" style="grid-column: 1 / -1; text-align: center; padding: 60px 20px; color: var(--text-muted);">
                <i data-lucide="help-circle" style="width: 48px; height: 48px; margin: 0 auto 16px auto; opacity: 0.5;"></i>
                <h4 style="font-size: 1.1rem; font-weight: 600; color: var(--text-dark); margin-bottom: 6px;">일치하는 유물이 없습니다.</h4>
                <p style="font-size: 0.85rem;">검색어나 분류 필터 조건을 조정한 후 다시 시도해 주세요.</p>
            </div>
        `;
        if (window.lucide) window.lucide.createIcons();
        return;
    }

    filtered.forEach(art => {
        const card = document.createElement("div");
        card.className = "artifact-card";
        
        // 카테고리별 유물 특징을 잘 부각할 수 있는 고풍스러운 벡터 로고 삽입
        let svgIcon = "";
        if (art.category === "tiles") {
            // 수막새 연화 와당 실루엣
            svgIcon = `<svg viewBox="0 0 100 100" width="70" height="70" opacity="0.15" fill="none" stroke="var(--primary-color)" stroke-width="2"><circle cx="50" cy="50" r="40"/><circle cx="50" cy="50" r="10"/><path d="M50 10 L50 40 M50 60 L50 90 M10 50 L40 50 M60 50 L90 50 M22 22 L43 43 M57 57 L78 78 M22 78 L43 57 M57 43 L78 22"/></svg>`;
        } else if (art.category === "ceramics") {
            // 청자 매병/호 실루엣
            svgIcon = `<svg viewBox="0 0 100 100" width="70" height="70" opacity="0.15" fill="none" stroke="var(--primary-color)" stroke-width="2"><path d="M50 10 C65 10, 75 25, 75 45 C75 65, 65 85, 55 90 L45 90 C35 85, 25 65, 25 45 C25 25, 35 10, 50 10 Z"/><path d="M40 10 L60 10 M45 90 L55 90"/></svg>`;
        } else {
            // 일반 보물 상자/왕관 실루엣
            svgIcon = `<svg viewBox="0 0 100 100" width="70" height="70" opacity="0.15" fill="none" stroke="var(--primary-color)" stroke-width="2"><rect x="25" y="30" width="50" height="40" rx="4"/><path d="M25 45 L75 45 M50 30 L50 45"/></svg>`;
        }

        // 카탈로그 썸네일 커스텀 (Unsplash 유물 사진 연동 또는 스타일링된 벡터 썸네일)
        let thumbContent = "";
        if (art.id === "artifact-sumaksae") {
            thumbContent = `<img src="https://images.unsplash.com/photo-1599708143431-7b008d5b88a8?q=80&w=300" alt="${art.name}">`;
        } else if (art.id === "artifact-teapot") {
            thumbContent = `<img src="https://images.unsplash.com/photo-1618220179428-22790b461013?q=80&w=300" alt="${art.name}">`;
        } else {
            // 직접 업로드 시는 벡터 실루엣으로 예술적으로 표시
            thumbContent = `<div class="vector-placeholder-thumb" style="display:flex; align-items:center; justify-content:center; width:100%; height:100%; background: #1f1f22;">${svgIcon}</div>`;
        }

        const catBadgeText = art.category === "tiles" ? "와전류" : art.category === "ceramics" ? "도자류" : art.category === "metal" ? "금속공예" : "불교조각";

        card.innerHTML = `
            <div class="card-thumb-area">
                ${thumbContent}
                <span class="card-badge">${catBadgeText}</span>
                <span class="card-sno-badge">${art.sno}</span>
            </div>
            <div class="card-info-area">
                <h3 class="card-info-title">${art.name}</h3>
                <div class="card-info-meta">
                    <span>${art.era}</span>
                    <span>•</span>
                    <span>${art.region.split(' ')[0]} 출토</span>
                </div>
                <p class="card-info-desc">${art.description}</p>
                
                <a href="#detail?id=${art.id}" class="view-detail-btn">3D 관찰 및 전시 정보 ➔</a>
            </div>
        `;
        gridContainer.appendChild(card);
    });

    if (window.lucide) window.lucide.createIcons();
}


// ==========================================================================
// 상세 페이지 정보 갱신
// ==========================================================================
function updateDetailPage(artifact) {
    // 1. 빵부스러기(Breadcrumbs) 네비게이션 갱신
    const catText = artifact.category === "tiles" ? "웅진 백제 와전" :
                    artifact.category === "ceramics" ? "공주의 도자기" :
                    artifact.category === "metal" ? "장신구 및 금속공예" :
                    artifact.category === "buddhist" ? "불교 문화재" : 
                    artifact.category === "conservation" ? "보존 과학 아카이브" : "박물관 가상 교육관";
    
    document.getElementById("bread-category").textContent = catText;
    document.getElementById("bread-name").textContent = artifact.name.split(" ")[0];

    // 2. 수평 유물 전환 탭바 생성 (국가유산청 레퍼런스 스타일)
    const tabContainer = document.getElementById("detail-asset-tabs");
    if (tabContainer) {
        tabContainer.innerHTML = "";
        // 현재 유물과 동일한 카테고리에 속한 모든 유물 필터링
        const related = window.state.artifacts.filter(a => a.category === artifact.category);
        
        related.forEach(relatedArt => {
            const tabBtn = document.createElement("a");
            tabBtn.href = `#detail?id=${relatedArt.id}`;
            tabBtn.className = "asset-tab-btn";
            if (relatedArt.id === artifact.id) {
                tabBtn.classList.add("active");
            }
            
            // 카테고리별 다채로운 아이콘 바인딩
            let iconName = "file-text";
            if (artifact.category === "tiles") iconName = "disc";
            else if (artifact.category === "ceramics") iconName = "cup-soda";
            else if (artifact.category === "metal") iconName = "sparkles";
            else if (artifact.category === "buddhist") iconName = "box";
            else iconName = "shield";
            
            tabBtn.innerHTML = `<i data-lucide="${iconName}" class="tab-icon"></i> <span>${relatedArt.name.split(" ")[0]}</span>`;
            tabContainer.appendChild(tabBtn);
        });
    }

    // 3. 카러셀 슬라이드 컨트롤 페이징 매핑 및 화살표 네비게이션 바인딩
    const relatedList = window.state.artifacts.filter(a => a.category === artifact.category);
    const currIdx = relatedList.findIndex(a => a.id === artifact.id);
    const totalCount = relatedList.length;
    
    document.getElementById("carousel-index-text").textContent = `${currIdx + 1} / ${totalCount}`;
    
    // 카러셀 화살표 클릭 시 탭 이동
    const prevBtn = document.getElementById("carousel-prev-btn");
    const nextBtn = document.getElementById("carousel-next-btn");
    
    if (prevBtn && nextBtn && totalCount > 0) {
        prevBtn.onclick = (e) => {
            e.preventDefault();
            const prevArt = relatedList[(currIdx - 1 + totalCount) % totalCount];
            window.location.hash = `#detail?id=${prevArt.id}`;
        };
        nextBtn.onclick = (e) => {
            e.preventDefault();
            const nextArt = relatedList[(currIdx + 1) % totalCount];
            window.location.hash = `#detail?id=${nextArt.id}`;
        };
    }

    // 4. 유물 감상 탭 사양 표(Specification Table) 갱신
    let badgeText = "소장품";
    if (artifact.sno.includes("국보")) badgeText = "국보";
    else if (artifact.sno.includes("보물") || artifact.id === "artifact-sumaksae-low") badgeText = "보물급";
    
    document.getElementById("detail-badge-gold").textContent = badgeText;
    document.getElementById("detail-prod-year-text").textContent = `제작년도 / 시대 : ${artifact.era}`;
    document.getElementById("detail-artifact-title").textContent = artifact.name;

    // 사양 셀 값 주입
    document.getElementById("spec-category").textContent = catText;
    document.getElementById("spec-era").textContent = artifact.era;
    document.getElementById("spec-color").textContent = artifact.color || "색조 정보 미제공";
    document.getElementById("spec-provider").textContent = artifact.region || "공주역사박물관";
    document.getElementById("spec-dimensions").textContent = `${artifact.dimensions} [재질/태토: ${artifact.material}]`;
    document.getElementById("detail-main-description").textContent = artifact.description;

    // 5. 큐레이터 정보 편집 폼 필드 로딩
    document.getElementById("m-name").value = artifact.name;
    document.getElementById("m-sno").value = artifact.sno;
    document.getElementById("m-era").value = artifact.era;
    document.getElementById("m-color").value = artifact.color;
    document.getElementById("m-material").value = artifact.material;
    document.getElementById("m-dimensions").value = artifact.dimensions;
    document.getElementById("m-region").value = artifact.region;
    document.getElementById("m-patterns").value = artifact.patterns;
    document.getElementById("m-description").value = artifact.description;

    // 6. 캡션 전시 카드 갱신
    updateCaptionCard(artifact);

    // 7. 주석 목록 탭 및 카운트 갱신
    renderAnnotationsList(artifact.hotspots || []);
}

// 전시 캡션 카드 드로잉
function updateCaptionCard(artifact) {
    document.getElementById("lbl-name-ko").textContent = artifact.name.split(" ")[0];
    
    const splitHan = artifact.name.split("(");
    document.getElementById("lbl-name-han").textContent = splitHan.length > 1 ? `(${splitHan[1]}` : "";
    
    document.getElementById("lbl-sno").textContent = artifact.sno;
    document.getElementById("lbl-era").textContent = artifact.era;
    document.getElementById("lbl-dimensions").textContent = artifact.dimensions;
    document.getElementById("lbl-region").textContent = artifact.region;
    document.getElementById("lbl-desc").textContent = artifact.description;
}

// 어노테이션 핫스팟 리스트 렌더링
function renderAnnotationsList(hotspots) {
    const countSpan = document.getElementById("hotspot-count");
    if (countSpan) countSpan.textContent = hotspots.length;

    const listContainer = document.getElementById("detail-annotations-list-container");
    if (!listContainer) return;

    listContainer.innerHTML = "";

    if (hotspots.length === 0) {
        listContainer.innerHTML = `
            <div style="text-align: center; padding: 30px 10px; color: var(--text-muted); font-size: 0.8rem;">
                등록된 어노테이션 주석이 없습니다.<br>
                주석 추가 모드로 모델 표면을 클릭해보세요.
            </div>
        `;
        return;
    }

    hotspots.forEach((hs, idx) => {
        const item = document.createElement("div");
        item.className = "annotation-item";
        
        // 클릭 시 카메라 타겟을 주석 위치로 변경
        item.addEventListener("click", () => {
            const mv = document.getElementById("heritage-viewer");
            if (mv) {
                // 이전 액티브 클래스 제거
                mv.querySelectorAll(".hotspot").forEach(h => h.classList.remove("active"));
                
                // 3D 뷰어 상의 핀 하이라이트 활성화
                const targetPin = mv.querySelector(`[id="${hs.id}"]`);
                if (targetPin) targetPin.classList.add("active");
                
                // 카메라 초점 이동
                const cleanPos = hs.position.replace(/m/g, "");
                mv.cameraTarget = cleanPos;
            }
        });

        item.innerHTML = `
            <div class="annotation-item-header">
                <span class="annotation-idx">${idx + 1}</span>
                <span class="annotation-item-title">${hs.title}</span>
                <button class="annotation-del-btn" data-id="${hs.id}" title="주석 제거">
                    <i data-lucide="trash-2"></i>
                </button>
            </div>
            <p class="annotation-item-body">${hs.content}</p>
        `;

        // 삭제 단추 작동
        const delBtn = item.querySelector(".annotation-del-btn");
        delBtn.addEventListener("click", (e) => {
            e.stopPropagation(); // 카드 자체 클릭 이벤트 차단
            if (confirm("이 3D 어노테이션 주석을 정말로 삭제하시겠습니까?")) {
                deleteHotspot(hs.id);
            }
        });

        listContainer.appendChild(item);
    });

    if (window.lucide) window.lucide.createIcons();
}

// ==========================================================================
// 전역 스페이스 매핑 (다른 스크립트에서 참조 가능하도록)
// ==========================================================================
window.initUI = initUI;
window.renderArtifactList = renderArtifactList;
window.updateDetailPage = updateDetailPage;
window.renderAnnotationsList = renderAnnotationsList;

/**
 * viewer.js - Google <model-viewer> 및 Three.js(OBJ/STL) 통합 듀얼 3D 뷰어 엔진
 */

// ES Module imports removed for local file:// compatibility

// model-viewer 전역 객체
let modelViewer = null;

// Three.js 엔진 전역 객체
let threeScene = null;
let threeCamera = null;
let threeRenderer = null;
let threeControls = null;
let currentThreeMesh = null;
let threeCanvas = null;
let threeAnimId = null;
let threeAutoRotate = true;

// 상태 변수
window.currentMode = "normal"; // "normal" | "hotspot" | "measure"
let measurePoints = []; // [{ position: [x,y,z], element: DOMElement }]

function initViewer() {
    modelViewer = document.getElementById("heritage-viewer");
    threeCanvas = document.getElementById("three-canvas");

    if (modelViewer) {
        // 1. 모델 뷰어 표면 클릭 이벤트 바인딩 (핫스팟 추가 및 측정 기능)
        modelViewer.addEventListener("click", handleViewerClick);
    }

    // 2. 조명/노출량 조절 이벤트 바인딩
    const exposureSlider = document.getElementById("viewer-exposure-range");
    if (exposureSlider) {
        exposureSlider.addEventListener("input", (e) => {
            const expVal = parseFloat(e.target.value);
            // model-viewer 적용
            if (modelViewer) modelViewer.exposure = expVal;
            // Three.js 조명 밝기 동시 조절
            if (threeScene) {
                threeScene.traverse((child) => {
                    if (child.isLight) {
                        child.intensity = child.name === "ambient" ? expVal * 0.6 : expVal * 0.8;
                    }
                });
            }
        });
    }

    // 3. 카메라 초기화 버튼 바인딩
    const resetCameraBtn = document.getElementById("viewer-reset-camera");
    if (resetCameraBtn) {
        resetCameraBtn.addEventListener("click", () => {
            if (modelViewer && modelViewer.style.display !== "none") {
                modelViewer.cameraOrbit = "unset";
                modelViewer.cameraTarget = "unset";
                modelViewer.fieldOfView = "unset";
            } else if (threeControls && threeCamera) {
                threeControls.reset();
                threeCamera.position.set(0, 0, 3);
                threeControls.target.set(0, 0, 0);
                threeControls.update();
            }
        });
    }

    // 4. 자동 회전 토글 버튼 바인딩
    const toggleRotateBtn = document.getElementById("viewer-toggle-rotate");
    if (toggleRotateBtn) {
        toggleRotateBtn.addEventListener("click", () => {
            if (modelViewer && modelViewer.style.display !== "none") {
                const isRotating = modelViewer.hasAttribute("auto-rotate");
                if (isRotating) {
                    modelViewer.removeAttribute("auto-rotate");
                    toggleRotateBtn.classList.remove("active");
                } else {
                    modelViewer.setAttribute("auto-rotate", "");
                    toggleRotateBtn.classList.add("active");
                }
            } else {
                threeAutoRotate = !threeAutoRotate;
                if (threeControls) threeControls.autoRotate = threeAutoRotate;
                toggleRotateBtn.classList.toggle("active", threeAutoRotate);
            }
        });
    }

    // 5. 고해상도 스냅샷 캡처 버튼 바인딩
    const screenshotBtn = document.getElementById("btn-viewer-screenshot");
    if (screenshotBtn) {
        screenshotBtn.addEventListener("click", captureSnapshot);
    }
}

// ==========================================================================
// 3D 모델 로딩 오케스트레이션 (GLB vs OBJ/STL 구분)
// ==========================================================================
function loadModel(src, hotspots = [], format = 'glb', size = '', name = '') {
    // 1. 모든 경고 및 보안 오버레이 초기 숨김
    document.getElementById("cors-warning-overlay").classList.remove("show");
    document.getElementById("big-file-warning-overlay").classList.remove("show");
    clearMeasurements();
    setMode("normal");

    // 2. 포맷별 로더 실행
    const isThreeFormat = (format === 'obj' || format === 'stl');

    if (isThreeFormat) {
        // Three.js 가동 모드
        if (modelViewer) modelViewer.style.display = "none";
        if (threeCanvas) threeCanvas.style.display = "block";

        // 대용량 경고 판단 (100MB 이상이거나 GB 단위인 경우)
        const isBigFile = size.includes("GB") || (size.includes("MB") && parseFloat(size) >= 100);

        if (isBigFile) {
            const bigOverlay = document.getElementById("big-file-warning-overlay");
            document.getElementById("big-file-size-placeholder").textContent = `${size} (${format.toUpperCase()})`;
            bigOverlay.classList.add("show");

            // 버튼 클릭 이벤트 단 한 번만 바인딩
            const yesBtn = document.getElementById("big-file-yes-btn");
            const noBtn = document.getElementById("big-file-no-btn");

            yesBtn.onclick = () => {
                bigOverlay.classList.remove("show");
                loadThreeModel(src, format, name);
            };

            noBtn.onclick = () => {
                bigOverlay.classList.remove("show");
                window.location.hash = "#list"; // 목록으로 탈출
            };
        } else {
            loadThreeModel(src, format, name);
        }
    } else {
        // model-viewer 가동 모드 (GLB)
        if (threeCanvas) threeCanvas.style.display = "none";
        if (modelViewer) modelViewer.style.display = "block";

        // Three.js 애니메이션 정지
        if (threeAnimId) {
            cancelAnimationFrame(threeAnimId);
            threeAnimId = null;
        }

        // GLB 주입
        modelViewer.src = src;
        
        // 이전 핫스팟 제거
        clearAllHotspots();
        
        // 핫스팟 삽입
        hotspots.forEach((hs, index) => {
            createHotspotElement(hs, index + 1);
        });
    }
}

// 뷰어 완전 리셋
function clearViewer() {
    if (modelViewer) {
        modelViewer.src = "";
    }
    if (threeScene && currentThreeMesh) {
        threeScene.remove(currentThreeMesh);
        currentThreeMesh = null;
    }
    if (threeAnimId) {
        cancelAnimationFrame(threeAnimId);
        threeAnimId = null;
    }
    clearAllHotspots();
    clearMeasurements();
    setMode("normal");
}

function clearAllHotspots() {
    if (!modelViewer) return;
    const existingHotspots = modelViewer.querySelectorAll(".hotspot");
    existingHotspots.forEach(hs => hs.remove());
}

// model-viewer 용 핫스팟 요소 동적 생성
function createHotspotElement(hotspotData, index) {
    const btn = document.createElement("button");
    btn.className = "hotspot";
    btn.id = hotspotData.id;
    btn.setAttribute("slot", `hotspot-${hotspotData.id}`);
    btn.setAttribute("data-position", hotspotData.position);
    btn.setAttribute("data-normal", hotspotData.normal);
    
    btn.addEventListener("click", (e) => {
        e.stopPropagation();
        modelViewer.querySelectorAll(".hotspot").forEach(h => h.classList.remove("active"));
        btn.classList.add("active");
        const cleanPos = hotspotData.position.replace(/m/g, "");
        modelViewer.cameraTarget = cleanPos;
    });

    const idxSpan = document.createElement("span");
    idxSpan.textContent = index;
    btn.appendChild(idxSpan);

    const label = document.createElement("div");
    label.className = "hotspot-label";
    
    const title = document.createElement("h4");
    title.textContent = `${index}. ${hotspotData.title}`;
    
    const content = document.createElement("p");
    content.textContent = hotspotData.content;
    
    label.appendChild(title);
    label.appendChild(content);
    btn.appendChild(label);

    modelViewer.appendChild(btn);
}


// ==========================================================================
// Three.js 엔진 구동 로직 (OBJ 및 STL 렌더링)
// ==========================================================================
function initThreeJS() {
    if (threeScene) return; // 이미 빌드되어 있으면 리턴

    const width = threeCanvas.parentElement.clientWidth || 600;
    const height = threeCanvas.parentElement.clientHeight || 500;

    // 1. Scene 생성
    threeScene = new THREE.Scene();
    threeScene.background = new THREE.Color(0x121212); // 고급스러운 다크박물관 톤

    // 2. Camera 설정
    threeCamera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    threeCamera.position.set(0, 0, 3);

    // 3. Renderer 설정
    threeRenderer = new THREE.WebGLRenderer({ canvas: threeCanvas, antialias: true, preserveDrawingBuffer: true });
    threeRenderer.setSize(width, height);
    threeRenderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    threeRenderer.shadowMap.enabled = true;

    // 4. OrbitControls 추가
    threeControls = new THREE.OrbitControls(threeCamera, threeCanvas);
    threeControls.enableDamping = true;
    threeControls.dampingFactor = 0.05;
    threeControls.autoRotate = threeAutoRotate;
    threeControls.autoRotateSpeed = 2.0;

    // 5. Lights 조명 추가
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    ambientLight.name = "ambient";
    threeScene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.name = "directional";
    dirLight.position.set(5, 10, 7);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    threeScene.add(dirLight);

    // 리사이즈 매핑
    window.addEventListener("resize", onThreeResize);
}

function onThreeResize() {
    if (!threeCanvas || !threeRenderer || !threeCamera) return;
    const width = threeCanvas.parentElement.clientWidth;
    const height = threeCanvas.parentElement.clientHeight;
    
    threeCamera.aspect = width / height;
    threeCamera.updateProjectionMatrix();
    threeRenderer.setSize(width, height);
}

function animateThree() {
    threeAnimId = requestAnimationFrame(animateThree);
    if (threeControls) threeControls.update();
    if (threeRenderer && threeScene && threeCamera) {
        threeRenderer.render(threeScene, threeCamera);
    }
}

// Three.js 실질 로딩 연동
function loadThreeModel(src, format, name) {
    // 엔진 초기 셋업
    initThreeJS();
    
    // 기존 메쉬 초기화
    if (currentThreeMesh) {
        threeScene.remove(currentThreeMesh);
        currentThreeMesh = null;
    }

    // 로딩 진행중 애니메이션 강제 루프 가동
    cancelAnimationFrame(threeAnimId);
    animateThree();

    // 로더 매핑
    let loader;
    if (format === 'obj') {
        loader = new THREE.OBJLoader();
    } else if (format === 'stl') {
        loader = new THREE.STLLoader();
    } else {
        console.error("지원하지 않는 포맷입니다.");
        return;
    }

    // CORS 및 file:// 경계 보안 우회
    loader.load(src, function(geometryOrGroup) {
        let mesh;
        
        if (format === 'stl') {
            // STL은 Geometry만 반환되므로 Mesh로 감싸줌
            const material = new THREE.MeshStandardMaterial({
                color: 0x90a090, // 은은한 청백색 톤
                roughness: 0.35,
                metalness: 0.1,
                flatShading: false
            });
            mesh = new THREE.Mesh(geometryOrGroup, material);
        } else {
            // OBJ는 Group이 반환됨
            geometryOrGroup.traverse((child) => {
                if (child.isMesh) {
                    child.material = new THREE.MeshStandardMaterial({
                        color: 0xc5a880, // 고풍스러운 골드/와당 청동색 톤
                        roughness: 0.5,
                        metalness: 0.15
                    });
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
            });
            mesh = geometryOrGroup;
        }

        // 중심 및 축척 규격화 (Fit to unit sphere)
        const box = new THREE.Box3().setFromObject(mesh);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());

        mesh.position.sub(center); // 중심을 (0,0,0)으로 이동
        
        const maxDim = Math.max(size.x, size.y, size.z);
        if (maxDim > 0) {
            const scale = 1.8 / maxDim; // 뷰포트에 잘차도록 스케일링
            mesh.scale.set(scale, scale, scale);
        }

        threeScene.add(mesh);
        currentThreeMesh = mesh;

        // 카메라 위치 초기화 및 타겟 설정
        threeCamera.position.set(0, 0, 3);
        threeControls.target.set(0, 0, 0);
        threeControls.update();
        
    }, function(xhr) {
        // 로딩율 콜백
        if (xhr.lengthComputable) {
            const percent = (xhr.loaded / xhr.total) * 100;
            console.log(`로딩 중: ${percent.toFixed(1)}%`);
        }
    }, function(error) {
        console.error("Three.js 로딩 중 실패 발생 (보안 정책 가능성):", error);
        // CORS 경고 팝업 활성화
        showCorsWarning(name, src, format);
    });
}

// CORS 에러 시 폴더 내 파일 직접 매핑 연결 오버레이 띄우기
function showCorsWarning(filename, src, format) {
    const overlay = document.getElementById("cors-warning-overlay");
    document.getElementById("cors-filename-placeholder").textContent = filename;
    overlay.classList.add("show");

    const fileBtn = document.getElementById("cors-file-select-btn");
    const fileInput = document.getElementById("cors-file-input");

    fileBtn.onclick = () => fileInput.click();

    fileInput.onchange = (e) => {
        if (e.target.files.length > 0) {
            const userFile = e.target.files[0];
            // 브라우저 세션 로컬 Blob URL 생성 (CORS 완전 회피 가능)
            const blobUrl = URL.createObjectURL(userFile);
            overlay.classList.remove("show");
            
            // 로컬 파일로 다시 로드 실행
            loadThreeModel(blobUrl, format, filename);
        }
    };
}


// ==========================================================================
// 큐레이터 모드 제어 (핫스팟 추가 및 측정 도구)
// ==========================================================================
function setMode(mode) {
    window.currentMode = mode;
    
    const hotspotBtn = document.getElementById("btn-mode-hotspot");
    const measureBtn = document.getElementById("btn-mode-measure");
    
    if (hotspotBtn) hotspotBtn.classList.toggle("active", mode === "hotspot");
    if (measureBtn) measureBtn.classList.toggle("active", mode === "measure");

    if (mode !== "measure") {
        clearMeasurements();
    }
}

// 클릭 좌표 판정 (model-viewer 구동 중에만 동작)
function handleViewerClick(e) {
    if (window.currentMode === "normal") return;

    // Three.js 구동 중에는 model-viewer가 안보이므로 동작 제어 패스
    if (modelViewer.style.display === "none") {
        alert("죄송합니다. 현재 OBJ/STL 렌더링 모드에서는 주석 핀 꼽기와 정밀 측정 기능이 지원되지 않습니다. GLB 모델을 사용해 주세요.");
        setMode("normal");
        return;
    }

    const rect = modelViewer.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const hit = modelViewer.positionAndNormalFromPoint(x, y);
    if (!hit) return;

    const { position, normal } = hit;

    if (window.currentMode === "hotspot") {
        openHotspotModal(position, normal);
    } 
    else if (window.currentMode === "measure") {
        handleMeasureClick(position);
    }
}

function openHotspotModal(position, normal) {
    const modal = document.getElementById("hotspot-edit-modal");
    const posInput = document.getElementById("h-position");
    const normInput = document.getElementById("h-normal");
    
    const posStr = `${position.x.toFixed(4)}m ${position.y.toFixed(4)}m ${position.z.toFixed(4)}m`;
    const normStr = `${normal.x.toFixed(4)}m ${normal.y.toFixed(4)}m ${normal.z.toFixed(4)}m`;

    posInput.value = posStr;
    normInput.value = normStr;

    modal.classList.add("open");
    
    document.getElementById("h-title").value = "";
    document.getElementById("h-content").value = "";
    document.getElementById("h-title").focus();
}


// ==========================================================================
// 가상 측정 도구 (Ruler) 메커니즘
// ==========================================================================
function handleMeasureClick(position) {
    if (measurePoints.length >= 2) {
        clearMeasurements();
    }

    const pin = document.createElement("button");
    pin.className = "hotspot measure-pin";
    pin.style.backgroundColor = "#ff3b30";
    pin.style.boxShadow = "0 0 10px #ff3b30";
    
    const posStr = `${position.x.toFixed(4)}m ${position.y.toFixed(4)}m ${position.z.toFixed(4)}m`;
    const markerSlotId = `measure-${Date.now()}`;
    
    pin.setAttribute("slot", markerSlotId);
    pin.setAttribute("data-position", posStr);
    
    const pinNum = measurePoints.length + 1;
    pin.innerHTML = `<span>${pinNum === 1 ? 'A' : 'B'}</span>`;
    
    modelViewer.appendChild(pin);
    measurePoints.push({ coords: [position.x, position.y, position.z], element: pin });

    if (measurePoints.length === 2) {
        const p1 = measurePoints[0].coords;
        const p2 = measurePoints[1].coords;
        
        const dx = p2[0] - p1[0];
        const dy = p2[1] - p1[1];
        const dz = p2[2] - p1[2];
        const distanceM = Math.sqrt(dx*dx + dy*dy + dz*dz);
        
        const distanceCm = distanceM * 100;
        
        const resultPanel = document.getElementById("measure-result-panel");
        const distanceText = document.getElementById("measure-distance-text");
        
        if (distanceText && resultPanel) {
            if (distanceCm < 1.0) {
                distanceText.textContent = `${(distanceCm * 10).toFixed(1)} mm`;
            } else {
                distanceText.textContent = `${distanceCm.toFixed(2)} cm`;
            }
            resultPanel.style.display = "flex";
        }
    }
}

function clearMeasurements() {
    measurePoints.forEach(pt => pt.element.remove());
    measurePoints = [];
    
    const resultPanel = document.getElementById("measure-result-panel");
    if (resultPanel) {
        resultPanel.style.display = "none";
    }
}


// ==========================================================================
// 신규 핫스팟 저장 및 삭제 처리
// ==========================================================================
function saveNewHotspot(title, content, position, normal) {
    if (!window.state.currentArtifact) return;

    const newHotspot = {
        id: `hs-${Date.now()}`,
        position,
        normal,
        title,
        content
    };

    if (!window.state.currentArtifact.hotspots) {
        window.state.currentArtifact.hotspots = [];
    }
    
    window.state.currentArtifact.hotspots.push(newHotspot);
    
    window.state.updateArtifact(window.state.currentArtifact.id, {
        hotspots: window.state.currentArtifact.hotspots
    });

    const nextIdx = window.state.currentArtifact.hotspots.length;
    createHotspotElement(newHotspot, nextIdx);

    window.renderAnnotationsList(window.state.currentArtifact.hotspots);
    setMode("normal");
}

function deleteHotspot(hotspotId) {
    if (!window.state.currentArtifact || !window.state.currentArtifact.hotspots) return;

    window.state.currentArtifact.hotspots = window.state.currentArtifact.hotspots.filter(hs => hs.id !== hotspotId);
    
    window.state.updateArtifact(window.state.currentArtifact.id, {
        hotspots: window.state.currentArtifact.hotspots
    });

    const pin = modelViewer.querySelector(`[id="${hotspotId}"]`);
    if (pin) pin.remove();

    clearAllHotspots();
    window.state.currentArtifact.hotspots.forEach((hs, idx) => {
        createHotspotElement(hs, idx + 1);
    });

    window.renderAnnotationsList(window.state.currentArtifact.hotspots);
}


// ==========================================================================
// 3D 스냅샷 캡처 (GLB/OBJ/STL 공통 지원)
// ==========================================================================
function captureSnapshot() {
    const filename = window.state.currentArtifact 
        ? `${window.state.currentArtifact.name.split(' ')[0]}_3D스냅샷.png` 
        : '문화유산_3D스냅샷.png';

    let url = "";

    // 현재 기동중인 뷰어 타입 판별
    if (modelViewer && modelViewer.style.display !== "none") {
        url = modelViewer.toDataURL("image/png");
    } else if (threeRenderer && threeCanvas && threeCanvas.style.display !== "none") {
        // Three.js 캔버스 캡처
        url = threeRenderer.domElement.toDataURL("image/png");
    } else {
        alert("캡처 가능한 3D 뷰포트가 활성화되어 있지 않습니다.");
        return;
    }
    
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}

// ==========================================================================
// 전역 스페이스 매핑 (다른 스크립트에서 참조 가능하도록)
// ==========================================================================
window.initViewer = initViewer;
window.loadModel = loadModel;
window.clearViewer = clearViewer;
window.clearMeasurements = clearMeasurements;
window.saveNewHotspot = saveNewHotspot;
window.deleteHotspot = deleteHotspot;
window.setMode = setMode;

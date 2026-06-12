import os
import gc
import trimesh
import numpy as np

# 작업 폴더 경로 지정 (현재 디렉토리)
BASE_DIR = os.path.abspath(os.path.dirname(__file__))

# 유물 목록 및 변환 설정
# (파일명, 출력할 glb 파일명, 타겟 face 개수)
ARTIFACTS_TO_PROCESS = [
    ("수막새_low.obj", "수막새_low.glb", 50000),
    ("와당.stl", "와당.glb", 80000),
    ("Seoksu_Finn.obj", "Seoksu_Finn.glb", 150000),
    ("159_1.obj", "159_1.glb", 150000)
]

def decimate_mesh(input_name, output_name, target_faces):
    input_path = os.path.join(BASE_DIR, input_name)
    output_path = os.path.join(BASE_DIR, output_name)
    
    if not os.path.exists(input_path):
        print(f"[SKIP] 파일이 없습니다: {input_name}")
        return
        
    print(f"\n[START] {input_name} 처리 중...")
    print(f"   - 입력 파일 크기: {os.path.getsize(input_path) / (1024*1024):.2f} MB")
    
    try:
        # 1. 3D 메쉬 로드
        print("   - 3D 파일 파싱 중 (대용량 파일의 경우 수 분이 걸릴 수 있습니다)...")
        mesh = trimesh.load(input_path, force='mesh')
        
        orig_faces = len(mesh.faces)
        orig_verts = len(mesh.vertices)
        print(f"   - 파싱 완료: Vertices={orig_verts:,}, Faces={orig_faces:,}")
        
        # 2. 감축 비율 계산
        if orig_faces <= target_faces:
            print(f"   - [INFO] 현재 면 수가 타겟 면 수({target_faces:,})보다 작으므로 감축 없이 변환만 진행합니다.")
            simplified_mesh = mesh
        else:
            keep_ratio = target_faces / orig_faces
            target_reduction = 1.0 - keep_ratio
            
            # fast-simplification을 통한 Quadric Decimation 수행
            print(f"   - 면 감축 수행 중: {orig_faces:,} -> {target_faces:,} (감축률: {target_reduction*100:.2f}%)")
            simplified_mesh = mesh.simplify_quadric_decimation(target_reduction)
            
            # 감축 검증
            new_faces = len(simplified_mesh.faces)
            new_verts = len(simplified_mesh.vertices)
            print(f"   - 감축 완료: Vertices={new_verts:,}, Faces={new_faces:,}")
            
        # 3. GLB 변환 및 저장
        print(f"   - GLB 파일로 압축 수출 중: {output_name}...")
        # model-viewer에서 잘 보이도록 메쉬의 중심을 (0,0,0)으로 이동 및 크기 규격화 보조
        simplified_mesh.neutralize() # 중심 정렬
        
        simplified_mesh.export(output_path)
        print(f"   - 저장 완료: {output_path}")
        print(f"   - 생성 파일 크기: {os.path.getsize(output_path) / (1024*1024):.2f} MB")
        print("[SUCCESS] 완료")
        
    except Exception as e:
        print(f"[ERROR] {input_name} 처리 실패: {str(e)}")
        
    finally:
        # 메모리 해제
        if 'mesh' in locals(): del mesh
        if 'simplified_mesh' in locals(): del simplified_mesh
        gc.collect()

if __name__ == "__main__":
    print("======================================================================")
    print(" Gongju Historical Museum 3D Mesh Decimation & GLB Converter")
    print("======================================================================")
    
    for input_name, output_name, target_faces in ARTIFACTS_TO_PROCESS:
        decimate_mesh(input_name, output_name, target_faces)
        
    print("\n======================================================================")
    print(" All optimizations completed successfully.")
    print("======================================================================")

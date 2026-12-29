"""
NH MNK - Unified Blender 5.3 Headless Asset Builder
Invokes local blender.exe to regenerate organ .glb assets deterministically (all 26 organs).
"""
import argparse
import os
import shutil
import subprocess
import sys

DEFAULT_BLENDER_PATHS = [
    r"C:\Program Files\Blender Foundation\Blender 5.3\blender.exe",
    r"C:\Program Files\Blender Foundation\Blender 5.2\blender.exe",
    r"C:\Program Files\Blender Foundation\Blender 5.0\blender.exe",
    r"C:\Program Files\Blender Foundation\Blender 4.4\blender.exe",
    r"C:\Program Files\Blender Foundation\Blender 4.3\blender.exe",
    r"C:\Program Files\Blender Foundation\Blender 4.2\blender.exe",
]


def find_blender_executable() -> str | None:
    env_path = os.environ.get("NH_MNK_BLENDER_EXE")
    if env_path and os.path.isfile(env_path):
        return env_path
    for p in DEFAULT_BLENDER_PATHS:
        if os.path.isfile(p):
            return p
    return shutil.which("blender")


def build_organ(organ: str, blender_exe: str | None = None) -> dict:
    root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    script_map = {
        "alveolus": os.path.join(root, "blender", "build_alveolus.py"),
        "nephron": os.path.join(root, "blender", "build_nephron.py"),
        "stomach": os.path.join(root, "blender", "build_stomach.py"),
        "heart": os.path.join(root, "blender", "build_heart.py"),
        "skin": os.path.join(root, "blender", "build_skin.py"),
        "ear": os.path.join(root, "blender", "build_ear.py"),
        "eye": os.path.join(root, "blender", "build_eye.py"),
        "liver": os.path.join(root, "blender", "build_liver.py"),
        "brain": os.path.join(root, "blender", "build_brain.py"),
        "vein": os.path.join(root, "blender", "build_vein.py"),
        "spine": os.path.join(root, "blender", "build_spine.py"),
        "airway": os.path.join(root, "blender", "build_airway.py"),
        "immune": os.path.join(root, "blender", "build_immune.py"),
        "thyroid": os.path.join(root, "blender", "build_thyroid.py"),
        "pelvis_male": os.path.join(root, "blender", "build_pelvis_male.py"),
        "pelvis_female": os.path.join(root, "blender", "build_pelvis_female.py"),
        "tumor": os.path.join(root, "blender", "build_tumor.py"),
        "tooth": os.path.join(root, "blender", "build_tooth.py"),
        "gallbladder": os.path.join(root, "blender", "build_gallbladder.py"),
        "pancreas": os.path.join(root, "blender", "build_pancreas.py"),
        "knee": os.path.join(root, "blender", "build_knee.py"),
        "colon": os.path.join(root, "blender", "build_colon.py"),
        "sinus": os.path.join(root, "blender", "build_sinus.py"),
        "bladder": os.path.join(root, "blender", "build_bladder.py"),
        "bone": os.path.join(root, "blender", "build_bone.py"),
        "muscle": os.path.join(root, "blender", "build_muscle.py"),
    }
    if organ not in script_map:
        raise ValueError(f"Unsupported organ: {organ}")

    exe = blender_exe or find_blender_executable()
    if not exe:
        raise FileNotFoundError("Local Blender executable not found.")

    out_path = os.path.join(root, "public", "models", f"{organ}.glb")
    cmd = [exe, "--background", "--factory-startup", "--python", script_map[organ], "--", out_path]
    proc = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
    if proc.returncode != 0 or not os.path.isfile(out_path):
        raise RuntimeError(
            f"Blender build failed for {organ} (code={proc.returncode}): {proc.stderr[-600:]}"
        )

    size_kb = round(os.path.getsize(out_path) / 1024.0, 1)
    return {
        "organ": organ,
        "output": out_path,
        "size_kb": size_kb,
        "blender_exe": exe,
    }


def main():
    parser = argparse.ArgumentParser(description="Build NH MNK 3D GLB assets via local Blender.")
    all_organs = ["alveolus", "nephron", "stomach", "heart", "skin", "ear", "eye", "liver", "brain", "vein", "spine", "airway", "immune", "thyroid", "pelvis_male", "pelvis_female", "tumor", "tooth", "gallbladder", "pancreas", "knee", "colon", "sinus", "bladder", "bone", "muscle"]
    parser.add_argument(
        "--organ",
        choices=["all", *all_organs],
        default="all",
    )
    args = parser.parse_args()

    targets = all_organs if args.organ == "all" else [args.organ]
    for target in targets:
        res = build_organ(target)
        print(f"OK: {res['organ']} -> {res['output']} ({res['size_kb']} KB)")


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        sys.exit(1)

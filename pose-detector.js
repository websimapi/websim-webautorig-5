import { PoseLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";

const MEDIAPIPE_LANDMARK_NAMES = {
    'nose': 0, 'left_eye_inner': 1, 'left_eye': 2, 'left_eye_outer': 3, 'right_eye_inner': 4,
    'right_eye': 5, 'right_eye_outer': 6, 'left_ear': 7, 'right_ear': 8, 'mouth_left': 9,
    'mouth_right': 10, 'left_shoulder': 11, 'right_shoulder': 12, 'left_elbow': 13,
    'right_elbow': 14, 'left_wrist': 15, 'right_wrist': 16, 'left_pinky': 17, 'right_pinky': 18,
    'left_index': 19, 'right_index': 20, 'left_thumb': 21, 'right_thumb': 22, 'left_hip': 23,
    'right_hip': 24, 'left_knee': 25, 'right_knee': 26, 'left_ankle': 27, 'right_ankle': 28,
    'left_heel': 29, 'right_heel': 30, 'left_foot_index': 31, 'right_foot_index': 32
};

export class PoseDetector {
    constructor() {
        this.poseLandmarker = null;
    }

    async init() {
        try {
            const vision = await FilesetResolver.forVisionTasks(
                "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.12/wasm"
            );
            this.poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
                baseOptions: {
                    modelAssetPath: `https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task`,
                    delegate: "GPU",
                },
                runningMode: "IMAGE",
                numPoses: 1,
            });
            console.log("PoseDetector initialized");
        } catch(error) {
            console.error("Failed to initialize PoseDetector:", error);
            alert("Failed to initialize pose detection model. Auto-placement will not work.");
        }
    }

    async detect(imageElement) {
        if (!this.poseLandmarker) {
            console.error("PoseDetector not initialized.");
            return null;
        }

        const results = this.poseLandmarker.detect(imageElement);

        if (results.landmarks && results.landmarks.length > 0) {
            const landmarks3D = results.landmarks[0]; // Get the first detected pose

            const landmarks2D = {};
            for (const [name, index] of Object.entries(MEDIAPIPE_LANDMARK_NAMES)) {
                if (landmarks3D[index]) {
                    // Normalize x/y to be 0-1 range for raycasting.
                    // MediaPipe already provides this.
                    landmarks2D[name] = {
                        x: landmarks3D[index].x,
                        y: landmarks3D[index].y,
                    };
                }
            }
            return landmarks2D;
        }

        return null; // No pose detected
    }
}
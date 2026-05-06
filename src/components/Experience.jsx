import {
  ContactShadows,
  Environment,
  Gltf,
  OrbitControls,
  PerspectiveCamera,
  Sky,
  useFBO,
  useVideoTexture,
} from "@react-three/drei";
import { Vector3 } from "three";
import { Avatar } from "./Avatar";
import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import { useRemote } from "../hooks/useRemote";

const VECTOR_ZERO = new Vector3(0, 0, 0);

export const Experience = () => {
  const videoTexture = useVideoTexture("/textures/bounce-patrick.mp4");

  const tvMaterila = useRef();

  const fontCamera = useRef();
  const fontRenderTarget = useFBO();

  const topCamera = useRef();
  const topRenderTarget = useFBO();

  const cornerCamera = useRef();
  const cornerRenderTarget = useFBO();

  const { mode } = useRemote();


  useFrame(({ gl, scene }) => {
    topCamera.current.lookAt(VECTOR_ZERO);
    fontCamera.current.lookAt(VECTOR_ZERO);
    cornerCamera.current.lookAt(VECTOR_ZERO);


    tvMaterila.current.map = videoTexture;
    let currentScreenTexture = videoTexture;


    if (mode === 'front') {
      
      // Open mouth and smile of the avatar
      scene.traverse((node) => {
        if (node.morphTargetInfluences) {
          // Apply Smile
          node.morphTargetInfluences[
            node.morphTargetDictionary["mouthSmile"]
          ] = 1;

          // Apply Mouth Open
          node.morphTargetInfluences[
            node.morphTargetDictionary["mouthOpen"]
          ] = 1;
        }
      });


      currentScreenTexture = fontRenderTarget.texture;
      // Rendering main scene from the font camera
      gl.setRenderTarget(fontRenderTarget);
      gl.render(scene, fontCamera.current);
    }
    if (mode === 'top') {
      currentScreenTexture = topRenderTarget.texture;
      // Rendering main scene from the top camera
      gl.setRenderTarget(topRenderTarget);
      gl.render(scene, topCamera.current);
    }

    if (mode === 'corner') {
      currentScreenTexture = cornerRenderTarget.texture;
      // Rendering main scene from the corner camera
      gl.setRenderTarget(cornerRenderTarget);
      gl.render(scene, cornerCamera.current);
    }



    gl.setRenderTarget(null);

    // Reset mouth and smile of the avatar
    scene.traverse((node) => {
      if (node.morphTargetInfluences) {
        // Apply Smile
        node.morphTargetInfluences[
          node.morphTargetDictionary["mouthSmile"]
        ] = 0;

        // Apply Mouth Open
        node.morphTargetInfluences[
          node.morphTargetDictionary["mouthOpen"]
        ] = 0;
      }
    });

    tvMaterila.current.map = currentScreenTexture;
  });

  return (
    <>
      <OrbitControls
        maxPolarAngle={Math.PI / 2}
        minDistance={2}
        maxDistance={5}
      />
      {/* Top camera ref */}
      <PerspectiveCamera
        position={[0, 0, -0.3]}
        fov={50}
        near={0.1}
        ref={fontCamera}
      />

      <PerspectiveCamera
        position={[0, 2.2, 0]}
        fov={30}
        near={0.1}
        ref={topCamera}
      />

      <PerspectiveCamera
        position={[2, 1.2, 2]}
        fov={30}
        near={0.1}
        ref={cornerCamera}
      />
      <group position-y={-0.5}>
        <group>
          <Sky />
          <Avatar rotation-y={Math.PI} scale={0.45} position-z={0.34} />
          <Gltf src="models/Room.glb" scale={0.3} rotation-y={-Math.PI / 2} />
          <mesh position-x={0.055} position-y={0.48} position-z={-0.601}>
            <planeGeometry args={[0.63, 0.44]} />
            {/* <meshBasicMaterial map={videoTexture} /> */}
            <meshBasicMaterial ref={tvMaterila} />
          </mesh>
        </group>
      </group>
      <Environment preset="sunset" />
      <ContactShadows position-y={-1} blur={2} opacity={0.42} />
    </>
  );
};

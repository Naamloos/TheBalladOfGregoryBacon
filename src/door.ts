import * as THREE from 'three';
import type Rapier from '@dimforge/rapier3d-compat';

const hipHeight = 1;
const leafHeight = 0.7;
const leafThickness = 0.06;
const swingLimit = 1.45;

// Café-style double door at hip height. Each leaf is a light dynamic body on a vertical hinge. A joint
// motor springs it back to closed, so the kinematic character controller can push it open by walking.
// Returns an update function that copies the physics poses onto the meshes. Call it after physics.step().
export function addSwingDoor(
  scene: THREE.Scene,
  physics: Rapier.World,
  R: typeof Rapier,
  x: number,
  z: number,
  width: number,
) {
  const hingeInset = 0.04;
  const gap = 0.05;
  const length = (width - hingeInset * 2 - gap) / 2;
  const wood = new THREE.MeshStandardMaterial({
    color: 0xa8743a,
    roughness: 0.7,
  });
  const trim = new THREE.MeshStandardMaterial({
    color: 0x287a78,
    roughness: 0.6,
  });

  const leaves = [-1, 1].map((side) => {
    const hingeX = x + side * (width / 2 - hingeInset);
    const centerX = hingeX - side * (length / 2);
    const anchorBody = physics.createRigidBody(R.RigidBodyDesc.fixed().setTranslation(hingeX, hipHeight, z));
    const body = physics.createRigidBody(
      R.RigidBodyDesc.dynamic()
        .setTranslation(centerX, hipHeight, z)
        .setLinearDamping(1)
        .setAngularDamping(1.5)
        .setCanSleep(false),
    );
    physics.createCollider(
      R.ColliderDesc.cuboid(length / 2, leafHeight / 2, leafThickness / 2)
        .setMass(2)
        .setFriction(0.2),
      body,
    );
    const joint = physics.createImpulseJoint(
      R.JointData.revolute(
        { x: 0, y: 0, z: 0 },
        { x: side * (length / 2), y: 0, z: 0 },
        { x: 0, y: 1, z: 0 },
      ),
      anchorBody,
      body,
      true,
    ) as Rapier.RevoluteImpulseJoint;
    joint.setLimits(-swingLimit, swingLimit);
    joint.configureMotorModel(R.MotorModel.AccelerationBased);
    joint.configureMotorPosition(0, 70, 9);

    const mesh = new THREE.Group();
    const panel = new THREE.Mesh(new THREE.BoxGeometry(length, leafHeight, leafThickness), wood);
    panel.castShadow = true;
    mesh.add(panel);
    // Vertical slats and top and bottom rails make the leaf read as a louvered café door.
    const slats = Math.round(length / 0.16);
    for (let i = 0; i < slats; i++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.04, leafHeight * 0.8, leafThickness + 0.02), trim);
      slat.position.x = -length / 2 + (i + 0.5) * (length / slats);
      mesh.add(slat);
    }
    for (const rail of [-1, 1]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(length, 0.06, leafThickness + 0.03), trim);
      bar.position.y = rail * (leafHeight / 2 - 0.03);
      mesh.add(bar);
    }
    scene.add(mesh);

    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, leafHeight + 0.5, 0.08), trim);
    post.position.set(hingeX, hipHeight, z);
    scene.add(post);
    return { body, mesh };
  });

  return () => {
    for (const { body, mesh } of leaves) {
      mesh.position.copy(body.translation());
      mesh.quaternion.copy(body.rotation());
    }
  };
}

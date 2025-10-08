import React, { useState, useEffect, useMemo } from 'react';
import { Line } from '@react-three/drei';
import * as THREE from 'three';

const TrajectoryCalculator = ({ 
  missilePhysics, 
  launchPosition, 
  targetPosition, 
  windSpeed = 0,
  atmosphericDensity = 1.225 
}) => {
  const [trajectoryPoints, setTrajectoryPoints] = useState([]);
  const [isCalculating, setIsCalculating] = useState(false);

  // Physics constants
  const GRAVITY = 9.81; // m/s²
  const EARTH_RADIUS = 6371000; // meters
  const AIR_DENSITY_SEA_LEVEL = 1.225; // kg/m³

  const calculateTrajectory = useMemo(() => {
    if (!missilePhysics || !launchPosition || !targetPosition) return [];

    setIsCalculating(true);

    const points = [];
    const deltaTime = 0.5; // seconds per calculation step
    const maxSteps = 1000;

    // Initial conditions
    let position = new THREE.Vector3(...launchPosition);
    let velocity = new THREE.Vector3();
    let mass = missilePhysics.mass;
    let fuelMass = mass * 0.7; // Assume 70% of mass is fuel
    let time = 0;

    // Calculate initial velocity direction (simplified ballistic trajectory)
    const target = new THREE.Vector3(...targetPosition);
    const distance = position.distanceTo(target);
    const launchAngle = Math.atan2(target.y - position.y, distance) + 0.1; // Slightly elevated

    // Initial velocity components
    velocity.x = missilePhysics.initialVelocity * Math.cos(launchAngle);
    velocity.y = missilePhysics.initialVelocity * Math.sin(launchAngle);
    velocity.z = 0;

    for (let step = 0; step < maxSteps; step++) {
      // Store current position
      points.push([position.x, position.y, position.z]);

      // Calculate forces
      const forces = new THREE.Vector3(0, 0, 0);

      // 1. Gravitational force
      const gravityForce = new THREE.Vector3(0, -mass * GRAVITY, 0);
      forces.add(gravityForce);

      // 2. Thrust force (during burn time)
      if (time < missilePhysics.burnTime && fuelMass > 0) {
        const thrustDirection = velocity.clone().normalize();
        const thrust = thrustDirection.multiplyScalar(missilePhysics.thrust);
        forces.add(thrust);
        
        // Consume fuel
        const fuelConsumption = (missilePhysics.thrust / 100000) * deltaTime;
        fuelMass = Math.max(0, fuelMass - fuelConsumption);
        mass = missilePhysics.mass - (missilePhysics.mass * 0.7 - fuelMass);
      }

      // 3. Drag force
      const altitude = Math.max(0, position.y);
      const airDensity = AIR_DENSITY_SEA_LEVEL * Math.exp(-altitude / 8000); // Atmospheric model
      const velocityMagnitude = velocity.length();
      const dragMagnitude = 0.5 * airDensity * velocityMagnitude * velocityMagnitude * missilePhysics.dragCoefficient * 1; // Simplified area
      const dragDirection = velocity.clone().normalize().multiplyScalar(-dragMagnitude);
      forces.add(dragDirection);

      // 4. Wind force (simplified)
      const windForce = new THREE.Vector3(windSpeed * 10, 0, 0);
      forces.add(windForce);

      // Apply forces (F = ma, so a = F/m)
      const acceleration = forces.divideScalar(mass);

      // Update velocity and position (Euler integration)
      velocity.add(acceleration.clone().multiplyScalar(deltaTime));
      position.add(velocity.clone().multiplyScalar(deltaTime));

      // Update time
      time += deltaTime;

      // Break conditions
      if (position.y < 0 && step > 10) break; // Hit ground
      if (position.distanceTo(new THREE.Vector3(...launchPosition)) > missilePhysics.maxRange) break; // Max range
    }

    setIsCalculating(false);
    return points;
  }, [missilePhysics, launchPosition, targetPosition, windSpeed, atmosphericDensity]);

  useEffect(() => {
    setTrajectoryPoints(calculateTrajectory);
  }, [calculateTrajectory]);

  if (trajectoryPoints.length < 2) return null;

  return (
    <group>
      {/* Main trajectory line */}
      <Line
        points={trajectoryPoints}
        color="#ff6b6b"
        lineWidth={3}
        segments
      />
      
      {/* Trajectory markers */}
      {trajectoryPoints.filter((_, index) => index % 20 === 0).map((point, index) => (
        <mesh key={index} position={point}>
          <sphereGeometry args={[0.1]} />
          <meshBasicMaterial color="#ff6b6b" />
        </mesh>
      ))}

      {/* Impact point marker */}
      {trajectoryPoints.length > 0 && (
        <mesh position={trajectoryPoints[trajectoryPoints.length - 1]}>
          <sphereGeometry args={[0.3]} />
          <meshBasicMaterial color="#ff0000" />
        </mesh>
      )}
    </group>
  );
};

export default TrajectoryCalculator;

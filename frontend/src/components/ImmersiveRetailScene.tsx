"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

import type { PlatformData } from "@/types/platform";

type View = "executive" | "forecast" | "inventory" | "data" | "insights";

const viewColors: Record<View, { primary: string; secondary: string; alert: string }> = {
  executive: { primary: "#18c6b8", secondary: "#f2b84b", alert: "#ff5d7a" },
  forecast: { primary: "#6da7ff", secondary: "#18c6b8", alert: "#f2b84b" },
  inventory: { primary: "#f2b84b", secondary: "#51d087", alert: "#ff5d7a" },
  data: { primary: "#51d087", secondary: "#6da7ff", alert: "#f2b84b" },
  insights: { primary: "#c08bff", secondary: "#18c6b8", alert: "#ff5d7a" },
};

export function ImmersiveRetailScene({
  data,
  activeView,
}: {
  data: PlatformData | null;
  activeView: View;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
    camera.position.set(0, 3.2, 9.2);

    const root = new THREE.Group();
    root.rotation.x = -0.18;
    scene.add(root);

    const colors = viewColors[activeView];
    const primary = new THREE.Color(colors.primary);
    const secondary = new THREE.Color(colors.secondary);
    const alert = new THREE.Color(colors.alert);

    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    const keyLight = new THREE.PointLight(primary, 44, 16);
    keyLight.position.set(-3.2, 5.8, 4.6);
    scene.add(keyLight);
    const rimLight = new THREE.PointLight(secondary, 28, 18);
    rimLight.position.set(5.2, 2.4, -3.8);
    scene.add(rimLight);

    const grid = new THREE.GridHelper(18, 34, 0x38515f, 0x22303a);
    grid.position.y = -1.15;
    root.add(grid);

    const revenue = data?.dashboard.revenue_trend ?? [];
    const regions = data?.dashboard.regional_performance ?? [];
    const inventory = data?.inventory ?? [];
    const anomalies = data?.anomalies ?? [];

    const hubMaterial = new THREE.MeshStandardMaterial({
      color: primary,
      emissive: primary,
      emissiveIntensity: 0.95,
      metalness: 0.42,
      roughness: 0.28,
    });
    const hub = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 2), hubMaterial);
    hub.position.set(0, 0.35, 0);
    root.add(hub);

    const ringMaterial = new THREE.MeshBasicMaterial({
      color: secondary,
      transparent: true,
      opacity: 0.32,
    });
    const rings = [1.45, 2.55, 3.85].map((radius) => {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.006, 8, 128), ringMaterial);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.25;
      root.add(ring);
      return ring;
    });

    const nodeGeometry = new THREE.SphereGeometry(0.11, 24, 16);
    const nodes: THREE.Mesh[] = [];
    const lineMaterial = new THREE.LineBasicMaterial({
      color: primary,
      transparent: true,
      opacity: 0.28,
    });

    const regionSource = regions.length
      ? regions
      : [
          { region: "Mumbai", growth: 9, revenue: 7 },
          { region: "Delhi NCR", growth: 6, revenue: 6 },
          { region: "Kolkata", growth: -5, revenue: 4 },
          { region: "Bengaluru", growth: 8, revenue: 6.8 },
          { region: "Hyderabad", growth: 4, revenue: 4.5 },
        ];

    regionSource.slice(0, 8).forEach((region, index) => {
      const angle = (index / Math.max(regionSource.length, 1)) * Math.PI * 2;
      const radius = 2.15 + (index % 3) * 0.56;
      const nodeColor = region.growth < 0 ? alert : index % 2 ? secondary : primary;
      const nodeMaterial = new THREE.MeshStandardMaterial({
        color: nodeColor,
        emissive: nodeColor,
        emissiveIntensity: region.growth < 0 ? 1.35 : 0.75,
        metalness: 0.22,
        roughness: 0.35,
      });
      const node = new THREE.Mesh(nodeGeometry, nodeMaterial);
      node.position.set(Math.cos(angle) * radius, 0.22 + Math.sin(index) * 0.26, Math.sin(angle) * radius);
      node.scale.setScalar(1 + Math.min(Number(region.revenue) / 80_000_000, 0.8));
      root.add(node);
      nodes.push(node);

      const points = [new THREE.Vector3(0, 0.35, 0), node.position.clone()];
      root.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), lineMaterial));
    });

    const bars = revenue.slice(-18).map((point, index) => {
      const height = Math.max(0.25, Math.min(2.6, Number(point.revenue) / 7_800_000));
      const barMaterial = new THREE.MeshStandardMaterial({
        color: index % 3 === 0 ? secondary : primary,
        emissive: index % 3 === 0 ? secondary : primary,
        emissiveIntensity: 0.35,
        transparent: true,
        opacity: 0.78,
        metalness: 0.18,
        roughness: 0.48,
      });
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.13, height, 0.13), barMaterial);
      bar.position.set(-4.8 + index * 0.55, -1.1 + height / 2, -3.05);
      root.add(bar);
      return bar;
    });

    const criticalCount = inventory.filter((alertItem) => alertItem.severity === "critical").length;
    const anomalyCount = anomalies.filter((item) => item.severity === "high").length;
    const alertPulseMaterial = new THREE.MeshBasicMaterial({
      color: alert,
      transparent: true,
      opacity: criticalCount || anomalyCount ? 0.48 : 0.18,
    });
    const alertPulse = new THREE.Mesh(new THREE.TorusGeometry(4.65, 0.012, 8, 160), alertPulseMaterial);
    alertPulse.rotation.x = Math.PI / 2;
    alertPulse.position.y = 0.28;
    root.add(alertPulse);

    const resize = () => {
      const width = canvas.clientWidth || window.innerWidth;
      const height = canvas.clientHeight || window.innerHeight;
      renderer.setSize(width, height, false);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
    };

    let frameId = 0;
    const startedAt = performance.now();
    const animate = () => {
      const elapsed = (performance.now() - startedAt) / 1000;
      root.rotation.y = Math.sin(elapsed * 0.08) * 0.18;
      hub.rotation.y = elapsed * 0.42;
      hub.rotation.x = elapsed * 0.18;
      rings.forEach((ring, index) => {
        ring.rotation.z = elapsed * (0.08 + index * 0.025);
      });
      nodes.forEach((node, index) => {
        const pulse = 1 + Math.sin(elapsed * 2.2 + index) * 0.1;
        node.scale.multiplyScalar(pulse / node.scale.x);
      });
      bars.forEach((bar, index) => {
        bar.position.y += Math.sin(elapsed * 1.5 + index) * 0.0009;
      });
      alertPulse.scale.setScalar(1 + Math.sin(elapsed * 1.8) * 0.035);
      alertPulse.rotation.z = -elapsed * 0.16;
      camera.position.x = Math.sin(elapsed * 0.12) * 0.42;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
      frameId = window.requestAnimationFrame(animate);
    };

    resize();
    animate();
    window.addEventListener("resize", resize);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
      renderer.dispose();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => material.dispose());
        }
      });
    };
  }, [activeView, data]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 h-screen w-screen opacity-95"
      aria-hidden
    />
  );
}

import { FBXLoader } from 'three/examples/jsm/loaders/FBXLoader';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader';
import { KTX2Loader } from 'three/examples/jsm/loaders/KTX2Loader';
import * as THREE from 'three';

export class ModelLoader {
  constructor() {
    // Initialize loaders
    this.fbxLoader = new FBXLoader();
    this.gltfLoader = new GLTFLoader();
    this.objLoader = new OBJLoader();
    this.textureLoader = new THREE.TextureLoader();
    
    // Setup DRACO compression loader for better performance
    this.dracoLoader = new DRACOLoader();
    this.dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
    this.dracoLoader.preload();
    
    // Setup KTX2 loader for compressed textures
    this.ktx2Loader = new KTX2Loader();
    this.ktx2Loader.setTranscoderPath('https://cdn.jsdelivr.net/npm/three@0.158.0/examples/jsm/libs/basis/');
    
    // Configure GLTF loader with compression support
    this.gltfLoader.setDRACOLoader(this.dracoLoader);
    this.gltfLoader.setKTX2Loader(this.ktx2Loader);
    
    // Model cache for performance
    this.modelCache = new Map();
    this.loadingPromises = new Map();
    
    // Loading manager for progress tracking
    this.loadingManager = new THREE.LoadingManager();
    this.setupLoadingManager();
  }

  setupLoadingManager() {
    this.loadingManager.onLoad = () => {
      console.log('✅ All models loaded successfully');
    };
    
    this.loadingManager.onProgress = (url, loaded, total) => {
      const progress = Math.round((loaded / total) * 100);
      console.log(`📦 Loading: ${url} - ${progress}%`);
    };
    
    this.loadingManager.onError = (url) => {
      console.error('❌ Failed to load:', url);
    };
  }

  /**
   * Enhanced FBX Model Loader with caching and optimization
   */
  async loadFBXModel(path, options = {}) {
    const {
      scale = 0.01,
      autoCenter = true,
      enableShadows = true,
      flipTextures = true,
      enableAnimations = true
    } = options;

    // Check cache first
    const cacheKey = `fbx:${path}:${JSON.stringify(options)}`;
    if (this.modelCache.has(cacheKey)) {
      console.log('📋 Loading FBX from cache:', path);
      return this.modelCache.get(cacheKey).clone();
    }

    // Prevent duplicate loading
    if (this.loadingPromises.has(cacheKey)) {
      return this.loadingPromises.get(cacheKey);
    }

    const loadPromise = new Promise((resolve, reject) => {
      this.fbxLoader.setPath('');
      this.fbxLoader.manager = this.loadingManager;

      this.fbxLoader.load(
        path,
        (fbx) => {
          try {
            // Apply scaling
            if (scale !== 1) {
              fbx.scale.setScalar(scale);
            }

            // Center the model
            if (autoCenter) {
              const box = new THREE.Box3().setFromObject(fbx);
              const center = box.getCenter(new THREE.Vector3());
              fbx.position.sub(center);
            }

            // Setup animations
            const animations = [];
            if (enableAnimations && fbx.animations && fbx.animations.length > 0) {
              fbx.animations.forEach((clip, index) => {
                animations.push(clip);
                console.log(`🎬 Animation ${index}: ${clip.name}`);
              });
            }

            // Traverse and optimize materials
            this.optimizeMaterials(fbx, { enableShadows, flipTextures });

            // Add metadata
            fbx.userData = {
              originalPath: path,
              loadTime: Date.now(),
              animations: animations,
              type: 'FBX'
            };

            // Cache the model
            this.modelCache.set(cacheKey, fbx);
            console.log('✅ FBX model loaded successfully:', path);
            
            resolve(fbx);
          } catch (error) {
            console.error('Error processing FBX model:', error);
            reject(error);
          }
        },
        (progress) => {
          const percentage = Math.round((progress.loaded / progress.total) * 100);
          console.log(`🚀 Loading FBX model: ${percentage}%`);
        },
        (error) => {
          console.error('❌ Error loading FBX model:', error);
          this.loadingPromises.delete(cacheKey);
          reject(error);
        }
      );
    });

    this.loadingPromises.set(cacheKey, loadPromise);
    return loadPromise;
  }

  /**
   * Enhanced GLTF/GLB Model Loader with DRACO compression support
   */
  async loadGLTFModel(path, options = {}) {
    const {
      scale = 1,
      autoCenter = false,
      enableShadows = true,
      enableAnimations = true
    } = options;

    const cacheKey = `gltf:${path}:${JSON.stringify(options)}`;
    
    if (this.modelCache.has(cacheKey)) {
      console.log('📋 Loading GLTF from cache:', path);
      return this.modelCache.get(cacheKey).scene.clone();
    }

    if (this.loadingPromises.has(cacheKey)) {
      return this.loadingPromises.get(cacheKey);
    }

    const loadPromise = new Promise((resolve, reject) => {
      this.gltfLoader.manager = this.loadingManager;

      this.gltfLoader.load(
        path,
        (gltf) => {
          try {
            const scene = gltf.scene;

            // Apply scaling
            if (scale !== 1) {
              scene.scale.setScalar(scale);
            }

            // Center the model
            if (autoCenter) {
              const box = new THREE.Box3().setFromObject(scene);
              const center = box.getCenter(new THREE.Vector3());
              scene.position.sub(center);
            }

            // Setup animations
            const animations = [];
            if (enableAnimations && gltf.animations && gltf.animations.length > 0) {
              gltf.animations.forEach((clip, index) => {
                animations.push(clip);
                console.log(`🎬 GLTF Animation ${index}: ${clip.name}`);
              });
            }

            // Optimize materials
            this.optimizeMaterials(scene, { enableShadows });

            // Add metadata
            scene.userData = {
              originalPath: path,
              loadTime: Date.now(),
              animations: animations,
              type: 'GLTF'
            };

            // Cache the entire GLTF object
            this.modelCache.set(cacheKey, gltf);
            console.log('✅ GLTF model loaded successfully:', path);
            
            resolve(scene);
          } catch (error) {
            console.error('Error processing GLTF model:', error);
            reject(error);
          }
        },
        (progress) => {
          const percentage = Math.round((progress.loaded / progress.total) * 100);
          console.log(`🚀 Loading GLTF model: ${percentage}%`);
        },
        (error) => {
          console.error('❌ Error loading GLTF model:', error);
          this.loadingPromises.delete(cacheKey);
          reject(error);
        }
      );
    });

    this.loadingPromises.set(cacheKey, loadPromise);
    return loadPromise;
  }

  /**
   * Enhanced OBJ Model Loader
   */
  async loadOBJModel(path, options = {}) {
    const {
      scale = 1,
      autoCenter = true,
      enableShadows = true
    } = options;

    const cacheKey = `obj:${path}:${JSON.stringify(options)}`;
    
    if (this.modelCache.has(cacheKey)) {
      console.log('📋 Loading OBJ from cache:', path);
      return this.modelCache.get(cacheKey).clone();
    }

    if (this.loadingPromises.has(cacheKey)) {
      return this.loadingPromises.get(cacheKey);
    }

    const loadPromise = new Promise((resolve, reject) => {
      this.objLoader.manager = this.loadingManager;

      this.objLoader.load(
        path,
        (obj) => {
          try {
            // Apply scaling
            if (scale !== 1) {
              obj.scale.setScalar(scale);
            }

            // Center the model
            if (autoCenter) {
              const box = new THREE.Box3().setFromObject(obj);
              const center = box.getCenter(new THREE.Vector3());
              obj.position.sub(center);
            }

            // Optimize materials
            this.optimizeMaterials(obj, { enableShadows });

            // Add metadata
            obj.userData = {
              originalPath: path,
              loadTime: Date.now(),
              type: 'OBJ'
            };

            // Cache the model
            this.modelCache.set(cacheKey, obj);
            console.log('✅ OBJ model loaded successfully:', path);
            
            resolve(obj);
          } catch (error) {
            console.error('Error processing OBJ model:', error);
            reject(error);
          }
        },
        (progress) => {
          const percentage = Math.round((progress.loaded / progress.total) * 100);
          console.log(`🚀 Loading OBJ model: ${percentage}%`);
        },
        (error) => {
          console.error('❌ Error loading OBJ model:', error);
          this.loadingPromises.delete(cacheKey);
          reject(error);
        }
      );
    });

    this.loadingPromises.set(cacheKey, loadPromise);
    return loadPromise;
  }

  /**
   * Universal model loader that detects format automatically
   */
  async loadModel(path, options = {}) {
    const extension = path.split('.').pop().toLowerCase();
    
    switch (extension) {
      case 'fbx':
        return this.loadFBXModel(path, options);
      case 'gltf':
      case 'glb':
        return this.loadGLTFModel(path, options);
      case 'obj':
        return this.loadOBJModel(path, options);
      default:
        throw new Error(`Unsupported model format: ${extension}`);
    }
  }

  /**
   * Optimize materials for better performance
   */
  optimizeMaterials(object, options = {}) {
    const { enableShadows = true, flipTextures = true } = options;

    object.traverse((child) => {
      if (child.isMesh) {
        // Enable shadows
        if (enableShadows) {
          child.castShadow = true;
          child.receiveShadow = true;
        }

        // Optimize materials
        if (child.material) {
          if (Array.isArray(child.material)) {
            child.material.forEach(mat => {
              this.optimizeSingleMaterial(mat, { flipTextures });
            });
          } else {
            this.optimizeSingleMaterial(child.material, { flipTextures });
          }
        }

        // Optimize geometry
        if (child.geometry) {
          if (!child.geometry.attributes.normal) {
            child.geometry.computeVertexNormals();
          }
          child.geometry.computeBoundingBox();
          child.geometry.computeBoundingSphere();
        }
      }
    });
  }

  /**
   * Optimize individual material
   */
  optimizeSingleMaterial(material, options = {}) {
    const { flipTextures = true } = options;

    // Fix texture flipping for FBX models
    if (flipTextures && material.map) {
      material.map.flipY = false;
    }

    // Optimize material properties
    material.needsUpdate = true;
    
    // Enable environment mapping if available
    if (material.isMeshStandardMaterial || material.isMeshPhysicalMaterial) {
      material.envMapIntensity = 1.0;
    }
  }

  /**
   * Preload models for better performance
   */
  async preloadModels(paths, options = {}) {
    console.log('🔄 Preloading models:', paths);
    
    const loadPromises = paths.map(path => {
      return this.loadModel(path, { ...options, cache: true }).catch(error => {
        console.warn(`Failed to preload ${path}:`, error);
        return null;
      });
    });

    const results = await Promise.allSettled(loadPromises);
    const successful = results.filter(result => result.status === 'fulfilled').length;
    
    console.log(`✅ Preloaded ${successful}/${paths.length} models`);
    return results;
  }

  /**
   * Clear cache and dispose resources
   */
  dispose() {
    // Clear model cache
    this.modelCache.forEach((model, key) => {
      if (model && model.dispose) {
        model.dispose();
      }
    });
    this.modelCache.clear();
    this.loadingPromises.clear();

    // Dispose loaders
    if (this.dracoLoader) {
      this.dracoLoader.dispose();
    }
    if (this.ktx2Loader) {
      this.ktx2Loader.dispose();
    }

    console.log('🗑️ ModelLoader resources disposed');
  }

  /**
   * Get loading progress
   */
  getLoadingStats() {
    return {
      cached: this.modelCache.size,
      loading: this.loadingPromises.size,
      memory: this.estimateMemoryUsage()
    };
  }

  /**
   * Estimate memory usage (rough calculation)
   */
  estimateMemoryUsage() {
    let totalVertices = 0;
    let totalTextures = 0;

    this.modelCache.forEach(model => {
      if (model.traverse) {
        model.traverse(child => {
          if (child.geometry && child.geometry.attributes.position) {
            totalVertices += child.geometry.attributes.position.count;
          }
          if (child.material && child.material.map) {
            totalTextures++;
          }
        });
      }
    });

    return {
      vertices: totalVertices,
      textures: totalTextures,
      estimated: `${Math.round(totalVertices * 24 / 1024 / 1024)}MB` // Rough estimate
    };
  }
}

// Singleton instance for global use
export const modelLoader = new ModelLoader();

// React Hook for easy integration with React Three Fiber
export function useModelLoader() {
  return modelLoader;
}

// Preload common models
export function preloadMissileModels() {
  return modelLoader.preloadModels([
    '/models/brahmos.glb',
    '/models/agni5.glb',
    '/models/blackhole.glb'
  ]);
}

export default ModelLoader;

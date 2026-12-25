(function () {
  "use strict";

  var container = document.getElementById("scene-container");
  var musicToggleBtn = document.getElementById("music-toggle");
  var musicLabel = document.getElementById("music-label");
  var hintPill = document.getElementById("hint-pill");
  var cardOverlay = document.getElementById("card-overlay");
  var closeCardX = document.getElementById("close-card");
  var closeCardBtn = document.getElementById("close-card-btn");

  if (!window.THREE || !container) return;

  // --- Scene, Camera, Renderer ---
  var scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x1f4276, 0.026);

  var camera = new THREE.PerspectiveCamera(
    42,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );

  var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  container.appendChild(renderer.domElement);

  // --- Lighting ---
  var hemiLight = new THREE.HemisphereLight(0xaad4ff, 0x3b5882, 0.95);
  scene.add(hemiLight);

  var moonLight = new THREE.DirectionalLight(0xfff1d6, 1.35);
  moonLight.position.set(6, 10, 7);
  moonLight.castShadow = true;
  moonLight.shadow.mapSize.width = 1024;
  moonLight.shadow.mapSize.height = 1024;
  moonLight.shadow.camera.near = 1;
  moonLight.shadow.camera.far = 28;
  var d = 6.5;
  moonLight.shadow.camera.left = -d;
  moonLight.shadow.camera.right = d;
  moonLight.shadow.camera.top = d;
  moonLight.shadow.camera.bottom = -d;
  moonLight.shadow.bias = -0.0005;
  scene.add(moonLight);

  var fillLight = new THREE.DirectionalLight(0x8ec5ff, 0.45);
  fillLight.position.set(-6, 4, -5);
  scene.add(fillLight);

  var presentGlowLight = new THREE.PointLight(0xffcf6b, 0.55, 7);
  presentGlowLight.position.set(1.25, 0.9, 2.35);
  scene.add(presentGlowLight);

  var treeWarmLight = new THREE.PointLight(0xffd782, 0.85, 8);
  treeWarmLight.position.set(0, 2.2, 0.5);
  scene.add(treeWarmLight);

  // --- Snowy Ground & Background Pines ---
  var snowMat = new THREE.MeshStandardMaterial({
    color: 0xf4f8ff,
    roughness: 0.88,
    metalness: 0.02,
    flatShading: true
  });

  var groundGeo = new THREE.SphereGeometry(14, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.45);
  var groundMesh = new THREE.Mesh(groundGeo, snowMat);
  groundMesh.scale.set(1.2, 0.16, 1.2);
  groundMesh.position.y = -2.18;
  groundMesh.receiveShadow = true;
  scene.add(groundMesh);

  function createMiniPine(x, z, scale) {
    var g = new THREE.Group();
    var trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.14, 0.5, 7),
      new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.9, flatShading: true })
    );
    trunk.position.y = 0.25;
    trunk.castShadow = true;
    g.add(trunk);

    var pineMat = new THREE.MeshStandardMaterial({ color: 0x206a4d, roughness: 0.8, flatShading: true });
    var tier1 = new THREE.Mesh(new THREE.ConeGeometry(0.7, 1.0, 8), pineMat);
    tier1.position.y = 0.9;
    tier1.castShadow = true;
    g.add(tier1);

    var tier2 = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.85, 8), pineMat);
    tier2.position.y = 1.45;
    tier2.castShadow = true;
    g.add(tier2);

    var cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.45, 8), snowMat);
    cap.position.y = 1.72;
    g.add(cap);

    g.position.set(x, -0.15, z);
    g.scale.setScalar(scale);
    scene.add(g);
  }

  createMiniPine(-4.8, -4.5, 0.9);
  createMiniPine(-2.6, -6.2, 1.15);
  createMiniPine(1.4, -6.4, 1.05);
  createMiniPine(4.6, -4.8, 0.95);
  createMiniPine(-6.2, -1.8, 0.8);
  createMiniPine(6.0, -2.0, 0.85);

  // --- Interactive Christmas Tree ---
  var treeGroup = new THREE.Group();
  treeGroup.position.set(-0.25, 0, -0.2);
  scene.add(treeGroup);

  var trunkMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.4, 1.05, 9),
    new THREE.MeshStandardMaterial({ color: 0x6d4225, roughness: 0.9, flatShading: true })
  );
  trunkMesh.position.y = 0.48;
  trunkMesh.castShadow = true;
  trunkMesh.receiveShadow = true;
  treeGroup.add(trunkMesh);

  var treeTiers = [
    { y: 1.4, r: 1.72, h: 1.5, color: 0x166b43 },
    { y: 2.25, r: 1.38, h: 1.35, color: 0x1a7a4c },
    { y: 3.0, r: 1.04, h: 1.18, color: 0x208956 },
    { y: 3.66, r: 0.72, h: 0.98, color: 0x289861 }
  ];

  var ornamentColors = [0xe63946, 0xf4c430, 0x2ec4b6, 0xff758f, 0xffffff];
  var ornaments = [];

  treeTiers.forEach(function (tier, idx) {
    var coneGeo = new THREE.ConeGeometry(tier.r, tier.h, 10);
    var coneMat = new THREE.MeshStandardMaterial({
      color: tier.color,
      roughness: 0.76,
      metalness: 0.04,
      flatShading: true
    });
    var cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.y = tier.y;
    cone.rotation.y = idx * 0.42;
    cone.castShadow = true;
    cone.receiveShadow = true;
    treeGroup.add(cone);

    // Add subtle snowy dusting cap near upper tiers
    if (idx >= 1) {
      var frost = new THREE.Mesh(
        new THREE.ConeGeometry(tier.r * 0.56, tier.h * 0.48, 10),
        snowMat
      );
      frost.position.y = tier.y + tier.h * 0.28;
      frost.rotation.y = cone.rotation.y;
      treeGroup.add(frost);
    }

    // Place ornaments cleanly along the cone surface using tier geometry
    var count = 9 - idx * 2;
    for (var i = 0; i < count; i++) {
      var angle = (i / count) * Math.PI * 2 + idx * 0.7;
      var heightFrac = 0.22 + ((i % 2) * 0.24);
      var localY = (heightFrac - 0.5) * tier.h;
      var surfaceR = tier.r * (1 - heightFrac) * 0.98;
      var orbColor = ornamentColors[(i + idx) % ornamentColors.length];
      var orb = new THREE.Mesh(
        new THREE.SphereGeometry(0.11, 14, 12),
        new THREE.MeshStandardMaterial({
          color: orbColor,
          roughness: 0.22,
          metalness: 0.35
        })
      );
      orb.position.set(
        Math.cos(angle) * surfaceR,
        tier.y + localY,
        Math.sin(angle) * surfaceR
      );
      orb.castShadow = true;
      treeGroup.add(orb);
      ornaments.push(orb);
    }
  });

  // Golden Top Star (5-point extruded star)
  function createStarMesh() {
    var starShape = new THREE.Shape();
    var outerR = 0.38;
    var innerR = 0.16;
    for (var i = 0; i < 10; i++) {
      var rad = i % 2 === 0 ? outerR : innerR;
      var a = (i * Math.PI) / 5 - Math.PI / 2;
      var sx = Math.cos(a) * rad;
      var sy = -Math.sin(a) * rad;
      if (i === 0) starShape.moveTo(sx, sy);
      else starShape.lineTo(sx, sy);
    }
    starShape.closePath();

    var geo = new THREE.ExtrudeGeometry(starShape, {
      depth: 0.1,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.035,
      bevelSegments: 2
    });
    geo.center();

    var mat = new THREE.MeshStandardMaterial({
      color: 0xf7c948,
      emissive: 0xf59f00,
      emissiveIntensity: 0.55,
      roughness: 0.22,
      metalness: 0.78
    });
    var mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    return mesh;
  }

  var topStar = createStarMesh();
  topStar.position.y = 4.38;
  treeGroup.add(topStar);

  // Spiralling Twinkling Fairy Lights
  var fairyLights = [];
  var lightColors = [0xffe066, 0xff6b6b, 0x74c0fc, 0x63e6be, 0xffd8a8];
  var lightCount = 42;
  var bulbGeo = new THREE.SphereGeometry(0.058, 10, 8);

  for (var l = 0; l < lightCount; l++) {
    var t = l / (lightCount - 1);
    var ly = 0.85 + t * 3.15;
    var spiralAngle = t * Math.PI * 10;
    var maxR = 1.62 * (1 - t * 0.78) + 0.06;
    var baseColor = lightColors[l % lightColors.length];
    var bulbMat = new THREE.MeshStandardMaterial({
      color: baseColor,
      emissive: baseColor,
      emissiveIntensity: 1.0,
      roughness: 0.25
    });
    var bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.set(
      Math.cos(spiralAngle) * maxR,
      ly,
      Math.sin(spiralAngle) * maxR
    );
    treeGroup.add(bulb);
    fairyLights.push({
      mesh: bulb,
      mat: bulbMat,
      baseColor: new THREE.Color(baseColor),
      phase: l * 0.45
    });
  }

  var twinkleMode = 0; // 0: warm wave, 1: rainbow sparkle, 2: cheerful blink
  var treeBounceVel = 0;
  var treeBounceOffset = 0;

  // --- Hero Red Present with Golden Packaging Twine ---
  var presentGroup = new THREE.Group();
  presentGroup.position.set(1.25, 0.01, 2.25);
  presentGroup.rotation.y = -0.38;
  scene.add(presentGroup);

  var redBaseMat = new THREE.MeshStandardMaterial({
    color: 0xcf202b,
    roughness: 0.44,
    metalness: 0.08
  });

  var redLidMat = new THREE.MeshStandardMaterial({
    color: 0xdf2935,
    roughness: 0.4,
    metalness: 0.08
  });

  var twineMat = new THREE.MeshStandardMaterial({
    color: 0xebb949,
    emissive: 0x614209,
    emissiveIntensity: 0.16,
    roughness: 0.34,
    metalness: 0.62
  });

  var boxW = 1.06;
  var boxH = 0.82;
  var boxD = 1.06;

  // Hollow-looking box base: outer body + warm glowing interior plate at top
  var boxBaseMesh = new THREE.Mesh(
    new THREE.BoxGeometry(boxW, boxH, boxD),
    redBaseMat
  );
  boxBaseMesh.position.y = boxH / 2;
  boxBaseMesh.castShadow = true;
  boxBaseMesh.receiveShadow = true;
  presentGroup.add(boxBaseMesh);

  var innerGlowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(boxW * 0.86, boxD * 0.86),
    new THREE.MeshStandardMaterial({
      color: 0xffe49e,
      emissive: 0xffb703,
      emissiveIntensity: 0.85,
      roughness: 0.4
    })
  );
  innerGlowPlane.rotation.x = -Math.PI / 2;
  innerGlowPlane.position.y = boxH + 0.004;
  presentGroup.add(innerGlowPlane);

  // Helper to add a double-strand golden packaging twine segment
  function addDoubleTwine(parent, length, axis, x, y, z, radius) {
    var r = radius || 0.017;
    var offset = r * 1.45;
    var geo = new THREE.CylinderGeometry(r, r, length, 10);
    for (var s = -1; s <= 1; s += 2) {
      var strand = new THREE.Mesh(geo, twineMat);
      strand.castShadow = true;
      if (axis === "y") {
        strand.position.set(x + (Math.abs(z) > Math.abs(x) ? s * offset : 0), y, z + (Math.abs(x) >= Math.abs(z) ? s * offset : 0));
      } else if (axis === "x") {
        strand.rotation.z = Math.PI / 2;
        strand.position.set(x, y, z + s * offset);
      } else if (axis === "z") {
        strand.rotation.x = Math.PI / 2;
        strand.position.set(x + s * offset, y, z);
      }
      parent.add(strand);
    }
  }

  // Golden packaging twine wrapped around all 4 sides of the base
  var sideOffset = boxW / 2 + 0.012;
  addDoubleTwine(presentGroup, boxH + 0.02, "y", 0, boxH / 2, sideOffset);
  addDoubleTwine(presentGroup, boxH + 0.02, "y", 0, boxH / 2, -sideOffset);
  addDoubleTwine(presentGroup, boxH + 0.02, "y", sideOffset, boxH / 2, 0);
  addDoubleTwine(presentGroup, boxH + 0.02, "y", -sideOffset, boxH / 2, 0);

  // Lid Group (lifts & tilts open)
  var presentLidGroup = new THREE.Group();
  presentLidGroup.position.set(0, boxH, 0);
  presentGroup.add(presentLidGroup);

  var lidW = 1.15;
  var lidH = 0.22;
  var lidD = 1.15;

  var lidMesh = new THREE.Mesh(
    new THREE.BoxGeometry(lidW, lidH, lidD),
    redLidMat
  );
  lidMesh.position.y = 0.02;
  lidMesh.castShadow = true;
  lidMesh.receiveShadow = true;
  presentLidGroup.add(lidMesh);

  // Double-strand golden twine crossing the lid top and sides
  var lidTopY = 0.02 + lidH / 2 + 0.012;
  var lidSide = lidW / 2 + 0.012;
  addDoubleTwine(presentLidGroup, lidW + 0.03, "x", 0, lidTopY, 0);
  addDoubleTwine(presentLidGroup, lidD + 0.03, "z", 0, lidTopY, 0);
  addDoubleTwine(presentLidGroup, lidH + 0.02, "y", 0, 0.02, lidSide);
  addDoubleTwine(presentLidGroup, lidH + 0.02, "y", 0, 0.02, -lidSide);
  addDoubleTwine(presentLidGroup, lidH + 0.02, "y", lidSide, 0.02, 0);
  addDoubleTwine(presentLidGroup, lidH + 0.02, "y", -lidSide, 0.02, 0);

  // Golden twine bow on top of the lid
  var bowGroup = new THREE.Group();
  bowGroup.position.set(0, lidTopY + 0.02, 0);
  presentLidGroup.add(bowGroup);

  var knot = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), twineMat);
  knot.scale.set(1.1, 0.8, 1.1);
  knot.castShadow = true;
  bowGroup.add(knot);

  var loopGeo = new THREE.TorusGeometry(0.14, 0.018, 10, 22);
  var loopAngles = [0.35, Math.PI * 0.5 + 0.35, Math.PI + 0.35, Math.PI * 1.5 + 0.35];
  loopAngles.forEach(function (ang) {
    var loopHolder = new THREE.Group();
    loopHolder.rotation.y = ang;
    var loop = new THREE.Mesh(loopGeo, twineMat);
    loop.position.set(0.13, 0.07, 0);
    loop.rotation.z = 0.42;
    loop.scale.set(1.25, 0.72, 1);
    loop.castShadow = true;
    loopHolder.add(loop);
    bowGroup.add(loopHolder);
  });

  // Two draped twine tails
  for (var tailIdx = 0; tailIdx < 2; tailIdx++) {
    var tail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.011, 0.34, 8),
      twineMat
    );
    var dir = tailIdx === 0 ? 1 : -1;
    tail.position.set(dir * 0.14, 0.01, 0.16);
    tail.rotation.z = dir * -1.15;
    tail.rotation.x = 0.48;
    tail.castShadow = true;
    bowGroup.add(tail);
  }

  // --- Celebration Sparkle Burst Particles ---
  var bursts = [];
  var sparkleGeo = new THREE.OctahedronGeometry(0.055, 0);

  function spawnSparkleBurst(origin, count, palette) {
    for (var i = 0; i < count; i++) {
      var color = palette[i % palette.length];
      var mat = new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 1 });
      var mesh = new THREE.Mesh(sparkleGeo, mat);
      mesh.position.copy(origin);
      var theta = Math.random() * Math.PI * 2;
      var speed = 1.2 + Math.random() * 2.4;
      var vy = 2.0 + Math.random() * 3.0;
      scene.add(mesh);
      bursts.push({
        mesh: mesh,
        mat: mat,
        vx: Math.cos(theta) * speed,
        vy: vy,
        vz: Math.sin(theta) * speed,
        life: 0,
        maxLife: 0.9 + Math.random() * 0.6
      });
    }
  }

  // --- Falling 3D Snow ---
  function createSnowTexture() {
    var canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    var c2d = canvas.getContext("2d");
    var grad = c2d.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.5, "rgba(255, 255, 255, 0.7)");
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    c2d.fillStyle = grad;
    c2d.fillRect(0, 0, 64, 64);
    var tex = new THREE.CanvasTexture(canvas);
    return tex;
  }

  var snowCount = 350;
  var snowPositions = new Float32Array(snowCount * 3);
  var snowSpeeds = new Float32Array(snowCount);
  for (var s = 0; s < snowCount; s++) {
    snowPositions[s * 3] = (Math.random() - 0.5) * 20;
    snowPositions[s * 3 + 1] = Math.random() * 11;
    snowPositions[s * 3 + 2] = (Math.random() - 0.5) * 20;
    snowSpeeds[s] = 0.65 + Math.random() * 0.95;
  }
  var snowParticlesGeo = new THREE.BufferGeometry();
  snowParticlesGeo.setAttribute("position", new THREE.BufferAttribute(snowPositions, 3));
  var snowPoints = new THREE.Points(
    snowParticlesGeo,
    new THREE.PointsMaterial({
      size: 0.16,
      map: createSnowTexture(),
      transparent: true,
      opacity: 0.85,
      depthWrite: false
    })
  );
  scene.add(snowPoints);

  // --- Present & Card State ---
  var presentState = "closed"; // "closed" | "opening" | "open"
  var openProgress = 0;
  var cardScheduled = false;
  var cardOpen = false;
  var hoverPresent = false;
  var hoverTree = false;

  function showCard() {
    cardOpen = true;
    cardOverlay.classList.remove("hidden");
    cardOverlay.setAttribute("aria-hidden", "false");
    window.requestAnimationFrame(function () {
      cardOverlay.classList.add("visible");
    });
    hintPill.textContent = "Tap the tree to twinkle • Tap the present to read the card";
  }

  function hideCard() {
    cardOpen = false;
    cardOverlay.classList.remove("visible");
    cardOverlay.setAttribute("aria-hidden", "true");
    window.setTimeout(function () {
      if (!cardOpen) {
        cardOverlay.classList.add("hidden");
      }
    }, 320);
  }

  function openPresent() {
    if (presentState === "closed") {
      presentState = "opening";
      if (window.ChristmasAudio) {
        window.ChristmasAudio.playPresentOpen();
      }
      spawnSparkleBurst(
        new THREE.Vector3(presentGroup.position.x, boxH + 0.15, presentGroup.position.z),
        60,
        [0xffd166, 0xffffff, 0xff595e, 0xf7c948]
      );
      if (!cardScheduled) {
        cardScheduled = true;
        window.setTimeout(showCard, 650);
      }
    } else if (presentState === "open") {
      showCard();
    }
  }

  // --- Audio HUD ---
  function syncMusicButton(playing) {
    if (playing) {
      musicToggleBtn.classList.add("is-playing");
      musicToggleBtn.setAttribute("aria-pressed", "true");
      musicLabel.textContent = "Jingle On";
    } else {
      musicToggleBtn.classList.remove("is-playing");
      musicToggleBtn.setAttribute("aria-pressed", "false");
      musicLabel.textContent = "Play Jingle";
    }
  }

  musicToggleBtn.addEventListener("click", function (e) {
    e.stopPropagation();
    if (window.ChristmasAudio) {
      var playing = window.ChristmasAudio.toggle();
      syncMusicButton(playing);
    }
  });

  closeCardX.addEventListener("click", hideCard);
  closeCardBtn.addEventListener("click", hideCard);
  cardOverlay.addEventListener("click", function (e) {
    if (e.target === cardOverlay) hideCard();
  });
  window.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && cardOpen) hideCard();
  });

  // --- Custom Orbit & Raycast Interaction ---
  var target = new THREE.Vector3(0.1, 1.75, 0.25);
  var spherical = { theta: 0.28, phi: 1.15, radius: 8.8 };
  var targetSpherical = { theta: 0.28, phi: 1.15, radius: 8.8 };

  var isDragging = false;
  var pointerDownPos = { x: 0, y: 0 };
  var lastPointerPos = { x: 0, y: 0 };
  var dragDist = 0;

  var raycaster = new THREE.Raycaster();
  var ndc = new THREE.Vector2();

  function updateCamera() {
    var sinPhi = Math.sin(spherical.phi);
    camera.position.set(
      target.x + spherical.radius * sinPhi * Math.sin(spherical.theta),
      target.y + spherical.radius * Math.cos(spherical.phi),
      target.z + spherical.radius * sinPhi * Math.cos(spherical.theta)
    );
    camera.lookAt(target);
  }
  updateCamera();

  function updateHover(clientX, clientY) {
    if (cardOpen) {
      renderer.domElement.style.cursor = "default";
      return;
    }
    ndc.x = (clientX / window.innerWidth) * 2 - 1;
    ndc.y = -(clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);

    var hitPresent = raycaster.intersectObject(presentGroup, true).length > 0;
    var hitTree = !hitPresent && raycaster.intersectObject(treeGroup, true).length > 0;
    hoverPresent = hitPresent;
    hoverTree = hitTree;
    renderer.domElement.style.cursor = (hitPresent || hitTree) ? "pointer" : (isDragging ? "grabbing" : "grab");
  }

  renderer.domElement.addEventListener("pointerdown", function (e) {
    if (cardOpen) return;
    if (window.ChristmasAudio) {
      var started = window.ChristmasAudio.startOnInteraction();
      if (started) syncMusicButton(true);
    }
    isDragging = true;
    dragDist = 0;
    pointerDownPos.x = e.clientX;
    pointerDownPos.y = e.clientY;
    lastPointerPos.x = e.clientX;
    lastPointerPos.y = e.clientY;
    renderer.domElement.setPointerCapture(e.pointerId);
  });

  renderer.domElement.addEventListener("pointermove", function (e) {
    if (isDragging) {
      var dx = e.clientX - lastPointerPos.x;
      var dy = e.clientY - lastPointerPos.y;
      dragDist += Math.hypot(dx, dy);
      targetSpherical.theta -= dx * 0.0075;
      targetSpherical.phi = Math.max(0.42, Math.min(1.32, targetSpherical.phi - dy * 0.0055));
      lastPointerPos.x = e.clientX;
      lastPointerPos.y = e.clientY;
    } else {
      updateHover(e.clientX, e.clientY);
    }
  });

  renderer.domElement.addEventListener("pointerup", function (e) {
    if (!isDragging) return;
    isDragging = false;
    try {
      renderer.domElement.releasePointerCapture(e.pointerId);
    } catch (err) {}

    if (dragDist < 7 && !cardOpen) {
      ndc.x = (e.clientX / window.innerWidth) * 2 - 1;
      ndc.y = -(e.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(ndc, camera);

      if (raycaster.intersectObject(presentGroup, true).length > 0) {
        openPresent();
      } else if (raycaster.intersectObject(treeGroup, true).length > 0) {
        twinkleMode = (twinkleMode + 1) % 3;
        treeBounceVel = 0.075;
        if (window.ChristmasAudio) window.ChristmasAudio.playTreeChime();
        spawnSparkleBurst(
          new THREE.Vector3(treeGroup.position.x, 3.0, treeGroup.position.z),
          24,
          [0xffe066, 0x74c0fc, 0xff6b6b, 0x63e6be]
        );
      }
    }
  });

  renderer.domElement.addEventListener("wheel", function (e) {
    if (cardOpen) return;
    e.preventDefault();
    targetSpherical.radius = Math.max(5.8, Math.min(13.5, targetSpherical.radius + e.deltaY * 0.0045));
  }, { passive: false });

  window.addEventListener("resize", function () {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // --- Animation Loop ---
  function easeOutBack(x) {
    var c1 = 1.70158;
    var c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }

  var clock = new THREE.Clock();
  function animate() {
    window.requestAnimationFrame(animate);
    var dt = Math.min(clock.getDelta(), 0.05);
    var elapsed = clock.elapsedTime;

    // Gentle auto-rotation when idle
    if (!isDragging && !cardOpen) {
      targetSpherical.theta += 0.11 * dt;
    }

    // Damped spherical interpolation
    spherical.theta += (targetSpherical.theta - spherical.theta) * 0.1;
    spherical.phi += (targetSpherical.phi - spherical.phi) * 0.1;
    spherical.radius += (targetSpherical.radius - spherical.radius) * 0.1;
    updateCamera();

    // Top star spin & bob
    topStar.rotation.y = elapsed * 0.9;
    topStar.position.y = 4.38 + Math.sin(elapsed * 2.2) * 0.04;

    // Tree click bounce
    if (treeBounceVel !== 0 || Math.abs(treeBounceOffset) > 0.001) {
      treeBounceOffset += treeBounceVel;
      treeBounceVel -= treeBounceOffset * 0.22;
      treeBounceVel *= 0.82;
      treeGroup.scale.set(
        1 - treeBounceOffset * 0.35,
        1 + treeBounceOffset,
        1 - treeBounceOffset * 0.35
      );
    }

    // Fairy light twinkling modes
    for (var i = 0; i < fairyLights.length; i++) {
      var fl = fairyLights[i];
      var intensity = 1.0;
      if (twinkleMode === 0) {
        intensity = 0.65 + 0.65 * Math.sin(elapsed * 3.0 + fl.phase);
        fl.mat.color.copy(fl.baseColor);
        fl.mat.emissive.copy(fl.baseColor);
      } else if (twinkleMode === 1) {
        var hue = ((elapsed * 0.22 + i / fairyLights.length) % 1);
        fl.mat.color.setHSL(hue, 0.9, 0.65);
        fl.mat.emissive.setHSL(hue, 0.95, 0.55);
        intensity = 0.85 + 0.65 * Math.sin(elapsed * 4.5 + fl.phase);
      } else {
        var pulse = Math.sin(elapsed * 8.0 + fl.phase * 2.0);
        intensity = pulse > 0 ? 1.55 : 0.2;
        fl.mat.color.copy(fl.baseColor);
        fl.mat.emissive.copy(fl.baseColor);
      }
      fl.mat.emissiveIntensity = intensity;
      fl.mesh.scale.setScalar(0.85 + intensity * 0.22);
    }

    // Present idle wiggle & hover scale
    var desiredScale = hoverPresent ? 1.06 : 1.0;
    var curScale = presentGroup.scale.x;
    var nextScale = curScale + (desiredScale - curScale) * 0.14;
    presentGroup.scale.setScalar(nextScale);

    if (presentState === "closed") {
      var cycle = elapsed % 2.8;
      if (cycle < 0.55) {
        var w = Math.sin((cycle / 0.55) * Math.PI * 3);
        presentGroup.rotation.z = w * 0.05;
        presentGroup.position.y = 0.01 + Math.abs(w) * 0.055;
      } else {
        presentGroup.rotation.z *= 0.85;
        presentGroup.position.y = 0.01;
      }
      presentGlowLight.intensity = hoverPresent ? 1.1 : 0.55;
    } else if (presentState === "opening") {
      presentGroup.rotation.z *= 0.8;
      presentGroup.position.y = 0.01;
      openProgress = Math.min(1, openProgress + dt / 0.9);
      var eased = easeOutBack(openProgress);
      presentLidGroup.position.y = boxH + eased * 0.58;
      presentLidGroup.position.z = -eased * 0.42;
      presentLidGroup.rotation.x = -eased * 0.72;
      presentGlowLight.intensity = 0.55 + openProgress * 1.9;
      if (openProgress >= 1) {
        presentState = "open";
      }
    } else {
      presentGlowLight.intensity = 2.1 + Math.sin(elapsed * 2.8) * 0.35;
    }

    // Update celebration sparkle bursts
    for (var b = bursts.length - 1; b >= 0; b--) {
      var p = bursts[b];
      p.life += dt;
      if (p.life >= p.maxLife) {
        scene.remove(p.mesh);
        p.mat.dispose();
        bursts.splice(b, 1);
        continue;
      }
      p.vy -= 4.2 * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y += p.vy * dt;
      p.mesh.position.z += p.vz * dt;
      p.mesh.rotation.y += 4.5 * dt;
      p.mesh.rotation.x += 3.2 * dt;
      p.mat.opacity = 1 - p.life / p.maxLife;
    }

    // Update falling snow
    var posAttr = snowParticlesGeo.getAttribute("position");
    for (var k = 0; k < snowCount; k++) {
      var sy = posAttr.getY(k) - snowSpeeds[k] * dt;
      var sx = posAttr.getX(k) + Math.sin(elapsed * 0.9 + k) * 0.18 * dt;
      if (sy < -0.5) {
        sy = 10.5;
        sx = (Math.random() - 0.5) * 20;
      }
      posAttr.setXY(k, sx, sy);
    }
    posAttr.needsUpdate = true;

    renderer.render(scene, camera);
  }

  animate();
})();

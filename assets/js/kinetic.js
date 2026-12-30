// Kinetic Dance background, adapted from EUN dev_labs/Kinetic_dance.
// A grid is displaced by generated "audio" waves; the visitor can switch the source to their webcam.
// Webcam frames are read in the browser only and never leave the device.
(function () {
	var bg = document.getElementById('bg');
	var camBtn = document.getElementById('cam-toggle');
	if (!bg || !window.THREE) return;

	var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	var renderer;
	try {
		renderer = new THREE.WebGLRenderer({ antialias: true });
	} catch (e) {
		return; // no WebGL: the plain black page stays
	}

	var BPM = 128;
	var BEAT = 60 / BPM;
	var FOV = 70;
	var W = window.innerWidth < 700 ? 64 : 128; // grid columns; fewer on phones
	var H = (W * 3) / 4;
	// Waves get the full kinetic look; the webcam stays close to the real image so faces are recognisable.
	var MODES = {
		// bass: depth of the kick ripple added on top; pump: how much the image swells on each kick
		waves: { zDepth: 400, noise: 160, tilt: 0.3, margin: 1.25, wire: 0.3, bass: 0, pump: 0 },
		cam: { zDepth: 30, noise: 12, tilt: 0.06, margin: 1.12, wire: 0.05, bass: 30, pump: 0.025 },
	};
	var mode = MODES.waves;
	var noiseScale = (0.01 * 160) / W; // same look as the original 160-column grid
	var noiseSpeed = 0.02;
	var ease = reduceMotion ? 1 : 0.2;

	var perlin = new ImprovedNoise();
	var noisePosn = 0;
	var mouseX = 0;
	var mouseY = 0;
	var kick = 0; // 1 on each beat, decaying to 0 before the next
	var baseScale = new THREE.Vector3(1, 1, 1);

	var scene = new THREE.Scene();
	var camera = new THREE.PerspectiveCamera(FOV, 1, 1, 5000);
	camera.position.z = 600;
	scene.add(camera);

	var group = new THREE.Object3D();
	scene.add(group);

	var geometry = new THREE.PlaneGeometry(640, 480, W, H);
	geometry.dynamic = true;

	var meshMaterial = new THREE.MeshBasicMaterial({ color: 0x999999 }); // slightly darkens the webcam image so text stays readable
	var mesh = new THREE.Mesh(geometry, meshMaterial);
	mesh.visible = false; // only shown with the webcam texture
	group.add(mesh);

	var wireMaterial = new THREE.MeshBasicMaterial({
		color: 0xffffff,
		wireframe: true,
		transparent: true,
		opacity: 0.3,
		blending: THREE.AdditiveBlending,
	});
	var wire = new THREE.Mesh(geometry, wireMaterial);
	wire.position.z = 5;
	group.add(wire);

	renderer.sortObjects = false;
	var phone = window.innerWidth < 700;
	renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 2)); // lighter on phones
	bg.appendChild(renderer.domElement);

	// Webcam state
	var video = null;
	var stream = null;
	var pixels = null;
	var vidCanvas = document.createElement('canvas');
	vidCanvas.width = W + 1;
	vidCanvas.height = H + 1;
	var ctx = vidCanvas.getContext('2d', { willReadFrequently: true });

	// Generated audio: a slow carrier wave plus a kick ripple from the centre on every beat. Returns 0..1.
	function waveLevel(i, j, t) {
		var x = i / W - 0.5;
		var y = j / H - 0.5;
		var r = Math.sqrt(x * x + y * y);
		var phase = (t % BEAT) / BEAT;
		var kick = Math.exp(-phase * 5);
		return (
			0.5 +
			0.18 * Math.sin(x * 14 + t * 1.3) * Math.sin(y * 3 - t * 0.7) +
			0.22 * kick * Math.sin(r * 40 - phase * 12)
		);
	}

	// Webcam brightness at a grid point, weighted for human perception. Returns 0..1.
	function camLevel(i, j) {
		var base = (j * (W + 1) + i) * 4;
		return (0.34 * pixels[base] + 0.5 * pixels[base + 1] + 0.16 * pixels[base + 2]) / 255;
	}

	function updateDepths(t) {
		noisePosn += noiseSpeed;
		var phase = (t % BEAT) / BEAT;
		kick = Math.exp(-phase * 5);
		var useCam = video && video.readyState >= 2;
		if (useCam) {
			ctx.drawImage(video, 0, 0, W + 1, H + 1);
			pixels = ctx.getImageData(0, 0, W + 1, H + 1).data;
		}
		var verts = geometry.vertices;
		for (var j = 0; j <= H; j++) {
			for (var i = 0; i <= W; i++) {
				var level = useCam ? camLevel(i, j) : waveLevel(i, j, t);
				var z = mode.zDepth * level - mode.zDepth / 2;
				z += perlin.noise(i * noiseScale, j * noiseScale, noisePosn) * mode.noise;
				if (mode.bass) {
					var x = i / W - 0.5;
					var y = j / H - 0.5;
					z -= mode.bass * kick * Math.sin(Math.sqrt(x * x + y * y) * 30 - phase * 12);
				}
				z = -z; // inverted, as in the original
				var v = verts[j * (W + 1) + i];
				v.z += (z - v.z) * ease;
			}
		}
		geometry.verticesNeedUpdate = true;
	}

	function resize() {
		var w = window.innerWidth;
		var h = window.innerHeight;
		renderer.setSize(w, h);
		camera.aspect = w / h;
		camera.updateProjectionMatrix();
		// scale the 640x480 plane so it covers the viewport, with margin for the tilt
		var visH = 2 * camera.position.z * Math.tan((FOV * Math.PI) / 360);
		var visW = visH * camera.aspect;
		// webcam: keep the camera's own aspect ratio and mirror it like a selfie
		var cam = mode === MODES.cam && video && video.videoWidth;
		var planeH = cam ? (640 * video.videoHeight) / video.videoWidth : 480;
		var s = Math.max(visW / 640, visH / planeH) * mode.margin;
		baseScale.set(cam ? -s : s, (s * planeH) / 480, s);
		group.scale.copy(baseScale);
	}

	function setMode(m) {
		mode = m;
		wireMaterial.opacity = m.wire;
		bg.classList.toggle('cam', m === MODES.cam);
		resize();
	}

	function render() {
		group.rotation.x += (mouseY * mode.tilt - group.rotation.x) * 0.05;
		group.rotation.y += (mouseX * mode.tilt - group.rotation.y) * 0.05;
		var pump = 1 + mode.pump * kick;
		group.scale.set(baseScale.x * pump, baseScale.y * pump, baseScale.z);
		renderer.render(scene, camera);
	}

	var pauseBtn = document.getElementById('bg-pause');
	var paused = false;
	var nextFrame = 0;
	function frame(ms) {
		updateDepths(ms / 1000);
		render();
		nextFrame = requestAnimationFrame(frame);
	}
	function setPaused(p) {
		if (p === paused) return;
		paused = p;
		pauseBtn.textContent = p ? 'Resume background' : 'Pause background';
		if (p) cancelAnimationFrame(nextFrame);
		else nextFrame = requestAnimationFrame(frame);
	}

	window.addEventListener('resize', function () {
		resize();
		if (reduceMotion || paused) render();
	});

	resize();
	if (reduceMotion) {
		updateDepths(0); // one still frame, no animation
		render();
		return; // the webcam button stays hidden
	}

	window.addEventListener('mousemove', function (e) {
		mouseX = (e.clientX / window.innerWidth) * 2 - 1;
		mouseY = (e.clientY / window.innerHeight) * 2 - 1;
	});
	nextFrame = requestAnimationFrame(frame);
	if (pauseBtn) {
		pauseBtn.hidden = false;
		pauseBtn.addEventListener('click', function () { setPaused(!paused); });
	}

	// Webcam toggle: needs a secure context (https or localhost), otherwise the button stays hidden.
	if (!camBtn || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
	var idleLabel = camBtn.getAttribute('aria-label');
	var idleTitle = camBtn.title;
	function label(text, title) {
		camBtn.setAttribute('aria-label', text);
		camBtn.title = title || text;
	}
	camBtn.hidden = false;

	function stopCam() {
		if (stream) stream.getTracks().forEach(function (track) { track.stop(); });
		stream = null;
		video = null;
		mesh.visible = false;
		meshMaterial.map = null;
		meshMaterial.needsUpdate = true;
		setMode(MODES.waves);
		camBtn.setAttribute('aria-pressed', 'false');
		label(idleLabel, idleTitle);
	}

	camBtn.addEventListener('click', function () {
		setPaused(false); // a paused grid would freeze the picture while the camera is on
		if (stream) return stopCam();
		camBtn.disabled = true;
		label('Waiting for camera permission');
		navigator.mediaDevices
			// front camera on phones; a small stream is all the grid needs and saves battery
			.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false })
			.then(function (s) {
				stream = s;
				video = document.createElement('video');
				video.muted = true;
				video.playsInline = true;
				video.srcObject = s;
				return video.play();
			})
			.then(function () {
				meshMaterial.map = new THREE.VideoTexture(video);
				meshMaterial.needsUpdate = true;
				mesh.visible = true;
				setMode(MODES.cam);
				camBtn.disabled = false;
				camBtn.setAttribute('aria-pressed', 'true');
				label('Stop webcam background');
			})
			.catch(function () {
				stopCam();
				camBtn.disabled = false;
				label('Camera not available');
				setTimeout(function () { if (!stream) label(idleLabel, idleTitle); }, 3000);
			});
	});
})();

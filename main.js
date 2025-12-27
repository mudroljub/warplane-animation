const canvas = document.getElementById('canvas')
canvas.width = window.innerWidth
canvas.height = window.innerHeight

const cx = canvas.getContext('2d')
const warplane = new Image()
warplane.src = 'images/bomber-lancaster.png'

const water = new Image()
water.src = 'images/map.jpg'

const A = { x: 0, y: 0 }
const B = { x: 0, y: 0 }
let C = { x: 0, y: 0 }

const position = { x: 0, y: 0 }
let rotation = 0
let t = 0
const speed = 0.35

let then = Date.now();

/** UTILS */

function getControlPoint(A, B, curvature = 100) {
    const midX = (A.x + B.x) / 2
    const midY = (A.y + B.y) / 2

    const dx = B.x - A.x
    const dy = B.y - A.y

    const length = Math.hypot(dx, dy)
    const nx = -dy / length
    const ny = dx / length

    return {
        x: midX + nx * curvature,
        y: midY + ny * curvature
    }
}

function bezier(t, p0, p1, p2) {
    const u = 1 - t
    return {
        x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
        y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y
    }
}

function bezierTangent(t, p0, p1, p2) {
    return {
        x: 2 * (1 - t) * (p1.x - p0.x) + 2 * t * (p2.x - p1.x),
        y: 2 * (1 - t) * (p1.y - p0.y) + 2 * t * (p2.y - p1.y)
    }
}

const isEmpty = p => p.x == 0 && p.y == 0

const hasCoordinates = () => !isEmpty(A) && !isEmpty(B)

const setCoord = (p, e) => {
    p.x = e.clientX
    p.y = e.clientY
}

/** EVENTS */

document.addEventListener('click', e => {
    if (isEmpty(A)) {
        setCoord(A, e)
    } else if (isEmpty(B)) {
        setCoord(B, e)
        C = getControlPoint(A, B)
    } else {
        setCoord(A, e)
        B.x = B.y = t = 0
    }
})

/** RENDER */

const drawPlane = () => {
    cx.save()
    cx.translate(position.x, position.y)
    cx.rotate(rotation)
    cx.drawImage(
        warplane,
        -warplane.width / 2,
        -warplane.height / 2
    )
    cx.restore()
}

function drawCircle(pos, color = 'green', radius = 10) {
    cx.beginPath()
    cx.arc(pos.x, pos.y, radius, 0, Math.PI * 2)
    cx.fillStyle = color
    cx.fill()
}

function drawBackground() {
    if (!water.complete) return 

    cx.save()
    cx.globalAlpha = 0.1
    cx.drawImage(water, 0, 0, canvas.width, canvas.height)
    cx.restore()
}

/** UPDATE */

function movePlane(dt) {
    if (t > 1) return // stigao do cilja

    t += speed * dt

    const p = bezier(t, A, C, B)
    const tan = bezierTangent(t, A, C, B)

    position.x = p.x
    position.y = p.y
    rotation = Math.atan2(tan.y, tan.x)
}

const mainLoop = () => {
    requestAnimationFrame(mainLoop);
    const now = Date.now();
    const delta = now - then; // ms

    cx.drawImage(water, 0, 0, canvas.width, canvas.height)

    if (!isEmpty(A))
        drawCircle(A)

    if (!isEmpty(B))
        drawCircle(B, 'black')

    if (hasCoordinates()) {
        movePlane(delta / 1000); // s
        drawPlane()
    }

    then = now;
}

mainLoop()

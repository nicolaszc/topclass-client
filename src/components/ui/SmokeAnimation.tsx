'use client'

export default function SmokeAnimation() {

  return (
      <div className="smoke-wrapper h-full w-full z-0">
          <video id="smoke" className="bkg-video" autoPlay loop muted>
            <source src="https://trans.topclassclub.com/wp-content/themes/topclass/assets/video/smoke.mp4" type="video/mp4" />
          </video>
      </div>
  )
}
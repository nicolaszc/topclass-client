import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faXTwitter, faTelegram, faWhatsapp } from '@fortawesome/free-brands-svg-icons'
import Image from 'next/image'
import logoLight from '@/assets/logo/logo-tct-light.svg'
import siluetaDt from '@/assets/img/silueta-desktop.svg'
import Link from 'next/link'
import logoJd from '@/assets/logo/logo-jd.png'
import logoJj from '@/assets/logo/logo-jj.png'
import logoPh from '@/assets/logo/logo-ph.svg'
import logoLs from '@/assets/logo/logo-ls.png'
import logoNn from '@/assets/logo/logo-nn.png'
import topBanner from '@/assets/img/top-banner.png'
import topBannerMobile from '@/assets/img/top-banner-mobile.png'
export default function Footer() {
  return (
    <footer className="relative z-1" data-footer>

      <section className="partners mx-auto max-w-7xl px-6">
        <h6 className="text-center text-white font-medium mb-8">Partners</h6>
        <div className="partners flex items-center justify-around">
          <a href="#" className="inline-block opacity-65" ><Image src={logoJd} alt="logo partner" className="h-16 w-auto" height={64}/></a>   
          <a href="#" className="inline-block opacity-65" ><Image src={logoJj} alt="logo partner" className="h-20 w-auto" height={80}/></a>
          <a href="#" className="inline-block opacity-65" ><Image src={logoPh} alt="logo partner" className="h-10 w-auto" height={40}/></a>
          <a href="#" className="inline-block opacity-65" ><Image src={logoLs} alt="logo partner" className="h-20 w-auto" height={80}/></a>
          <a href="#" className="inline-block opacity-65" ><Image src={logoNn} alt="logo partner" className="h-20 w-auto" height={80}/></a>       
        </div>
      </section>

      <div className="w-full max-w-7xl mx-auto px-6 flex justify-between items-center mt-12 h-22.5 max-h-22.5 bg-linear-to-l from-[#87053f]/0 from-10% to-[#87053f]/0 to-90% via-[#d5025a] bg-blend-multiply">                                
          
        <Link href="https://topclassclub.com/" className="notranslate flex justify-center items-center h-20 max-h-20 w-full" translate="no">
          
          <Image src={topBanner} alt="..." className="hidden md:block m-auto absolute h-20 max-h-20 mix-blend-luminosity grayscale" height={80} />
          <Image src={topBannerMobile} alt="..." className="block md:hidden m-auto absolute h-20 max-h-20 mix-blend-luminosity grayscale" height={80} />
            
          <small className="block">NightClub Online</small>

          <h4 className="m-0 text-white relative">

              TopClassClub
              <div className="coming-soon absolute">
                  <i className="fa-solid fa-certificate absolute"></i>
                  <i className="fa-solid fa-certificate absolute"></i>
                  <div className="coming-soon-badge relative">
                      <i className="fa-solid fa-clock"></i> 
                      <span>Nuevo!</span>
                  </div>
              </div>
              <small>www.topclassclub.com</small>

          </h4>
          
        </Link>
                   
      </div>

      <div className="mx-auto max-w-7xl px-6 pt-10 pb-24 md:pb-2 text-sm flex flex-col justify-between items-center dark:opacity-75">
        
        <div className='rrss mt-4 mb-8 text-center text-white'>
          <p className='mb-1'>Siguenos en:</p>
          <a className='w-8 h-8 text-2xl mx-3' aria-label="LinkedIn de Zervired">
            <FontAwesomeIcon icon={faTelegram} />
          </a>
          <a className='w-8 h-8 text-2xl mx-3' aria-label="Twitter de Zervired">
            <FontAwesomeIcon icon={faXTwitter} />
          </a>
          <a className='w-8 h-8 text-2xl mx-3' aria-label="Instagram de Zervired">
            <FontAwesomeIcon icon={faWhatsapp} />
          </a>
        </div>  
        <Image
            src={logoLight}
            alt="Logo TopClass"
            height={40}
            className="h-11 w-auto text-sky-950 mb-3 opacity-80 dark:hidden"
            priority
          />  

        <Image
          src={logoLight}
          alt="Logo TopClass"
          height={40}
          className="h-11 w-auto text-sky-950 mb-3 opacity-80 hidden dark:block"
          priority
        /> 

        <small className='text-white'>© {new Date().getFullYear()} TopClassClub</small>
      </div>
      <Image
        src={siluetaDt}
        alt="Silueta TopClass"
        height={560}
        className="h-140 w-auto opacity-80 absolute bottom-0 right-0"
        priority
      /> 
    </footer>
  )
}

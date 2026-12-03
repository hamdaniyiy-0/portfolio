import { Device } from '@/components/ui/device-tw'
import MobileSiteContent from './MobileSiteContent'
import './DeviceShowcase.css'

/**
 * Panel kanan section "Code a Little. Create a Lot."
 *
 * HP dirender dengan tiga lapisan bodi supaya punya ketebalan nyata saat
 * diputar. Konten memakai versi mobile dari website utama, sehingga data
 * profil, proyek, dan kontak tetap sama dengan halaman desktop.
 */
export default function DeviceShowcase() {
  return (
    <div className="device-showcase-root w-full min-h-[600px] flex items-center justify-center relative">
      <Device
        frameColor="#efeffa"
        interactive={true}
        drag={true}
        isScrollable={true}
        width={320}
        tilt={15}
        rotateY={10}
        reflection={1}
        shadow={1}
        float={1}
        lift={1}
      >
        <div
          className="device-scroll-surface w-full h-full bg-[#0a0a0a] overflow-y-auto hide-scrollbar"
          onPointerDown={(event) => event.stopPropagation()}
          onPointerMove={(event) => event.stopPropagation()}
          onPointerUp={(event) => event.stopPropagation()}
        >
          <MobileSiteContent />
        </div>
      </Device>
    </div>
  )
}

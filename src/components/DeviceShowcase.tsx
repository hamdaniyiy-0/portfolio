import Device from './ui/device-tw'
import MobileSiteContent from './MobileSiteContent'
import './DeviceShowcase.css'

/**
 * Panel kanan section "Code a Little. Create a Lot."
 *
 * Isi layar HP memakai versi mobile-responsive dari website (data profil,
 * proyek, dan kontak yang sama). Tidak ada komponen Device kedua di dalam
 * layar dan tidak ada trik transform-scale, sehingga tidak ada render
 * ganda / "inception" yang membuat halaman berat.
 */
export default function DeviceShowcase() {
  return (
    <div className="device-showcase">
      <Device
        drag
        interactive
        isScrollable
        width={320}
        finish="titanium"
        intro
        bezel={1}
        reflection={1}
      >
        <MobileSiteContent />
      </Device>
    </div>
  )
}

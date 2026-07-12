'use client';

import { Car, Phone, Mail, MapPin, Facebook, Instagram, Twitter, Youtube, Wrench, Shield, HeadphonesIcon, ArrowUp } from 'lucide-react';
import { useNavigationStore } from '@/stores/navigation';

export default function AppFooter() {
  const { navigate } = useNavigationStore();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="border-t border-border/50 bg-background mt-auto">
      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <button onClick={() => navigate('storefront')} className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-lg gradient-blue flex items-center justify-center">
                <Car className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold">
                  <span className="gradient-text">Friends Motor</span>
                </h3>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider -mt-0.5">Private Limited</p>
              </div>
            </button>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Pakistan&apos;s premier automotive marketplace. Buy, sell, rent vehicles and find trusted automotive services.
            </p>
            <div className="flex gap-2">
              {[Facebook, Instagram, Twitter, Youtube].map((Icon, i) => (
                <button key={i} className="h-9 w-9 rounded-lg glass-card flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-primary/10 transition-colors">
                  <Icon className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold uppercase tracking-wider">Quick Links</h4>
            <div className="flex flex-col gap-2.5">
              {[
                { label: 'Buy Vehicles', view: 'vehicle-listing' },
                { label: 'Sell Your Car', view: 'vehicle-sell' },
                { label: 'Car Rentals', view: 'rentals' },
                { label: 'Auto Services', view: 'services' },
                { label: 'Luxury Cars', view: 'vehicle-listing', params: { category: 'luxury' } },
                { label: 'Imported Vehicles', view: 'vehicle-listing', params: { category: 'imported' } },
              ].map((item) => (
                <button
                  key={item.label}
                  onClick={() => navigate(item.view as any, item.params)}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors text-left"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Services */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold uppercase tracking-wider">Services</h4>
            <div className="flex flex-col gap-2.5">
              {[
                'Car Repair & Mechanics',
                'Denting & Painting',
                'Car Wash & Detailing',
                'Vehicle Inspection',
                'Car Recovery & Towing',
                'Insurance & Financing',
              ].map((item) => (
                <button
                  key={item}
                  onClick={() => navigate('services')}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors text-left"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* Contact */}
          <div className="space-y-4">
            <h4 className="text-sm font-semibold uppercase tracking-wider">Contact Us</h4>
            <div className="flex flex-col gap-3">
              <div className="flex items-start gap-2.5">
                <MapPin className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <span className="text-sm text-muted-foreground">Plot 45, Khalid Bin Waleed Road, Karachi, Pakistan</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-primary shrink-0" />
                <span className="text-sm text-muted-foreground">+92-21-111-FMOTOR</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 text-primary shrink-0" />
                <span className="text-sm text-muted-foreground">info@friendsmotor.pk</span>
              </div>
            </div>

            {/* Trust Badges */}
            <div className="flex flex-col gap-2 pt-2">
              {[
                { icon: Shield, label: 'SSL Encrypted' },
                { icon: HeadphonesIcon, label: '24/7 Support' },
                { icon: Wrench, label: 'Verified Sellers' },
              ].map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Icon className="h-3.5 w-3.5 text-primary" />
                  {label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-border/50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Friends Motor Private Limited. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <button onClick={scrollToTop} className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
              <ArrowUp className="h-3 w-3" /> Back to Top
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
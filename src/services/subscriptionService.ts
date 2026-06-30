import { Platform } from 'react-native';
import Purchases, { PurchasesPackage } from 'react-native-purchases';
import { useUserStore } from '../features/store/userStore';

const REVENUECAT_API_KEY_IOS = 'placeholder_ios_key';
const REVENUECAT_API_KEY_ANDROID = 'placeholder_android_key';

export class SubscriptionService {
  static async initialize(): Promise<void> {
    try {
      if (Platform.OS === 'web') return;

      const apiKey = Platform.OS === 'ios' ? REVENUECAT_API_KEY_IOS : REVENUECAT_API_KEY_ANDROID;
      
      if (apiKey.includes('placeholder')) {
        console.log('[Subscription] Iniciando em modo offline/desenvolvimento local (API Key placeholder).');
        return;
      }

      Purchases.configure({ apiKey });
      
      // Valida assinaturas no start do app
      await this.checkSubscriptionStatus();
    } catch (error) {
      console.warn('Erro ao inicializar RevenueCat (Entrando em modo de desenvolvimento local):', error);
      // Fallback: garante que a Store continue funcionando localmente
    }
  }

  static async checkSubscriptionStatus(): Promise<void> {
    try {
      if (Platform.OS === 'web') return;

      const customerInfo = await Purchases.getCustomerInfo();
      const activeEntitlements = customerInfo.entitlements.active;

      const setSubscription = useUserStore.getState().setSubscription;

      if (activeEntitlements['Ultra'] !== undefined) {
        setSubscription('ULTRA', activeEntitlements['Ultra'].periodType === 'TRIAL');
      } else if (activeEntitlements['Premium'] !== undefined) {
        setSubscription('PREMIUM', activeEntitlements['Premium'].periodType === 'TRIAL');
      } else {
        setSubscription('FREE', false);
      }
    } catch (error) {
      console.warn('Erro ao verificar status do RevenueCat:', error);
    }
  }

  static async purchasePackage(purchasesPackage: PurchasesPackage): Promise<boolean> {
    try {
      if (Platform.OS === 'web') {
        // Simulação na web
        const setSubscription = useUserStore.getState().setSubscription;
        const tier = purchasesPackage.identifier.includes('ultra') ? 'ULTRA' : 'PREMIUM';
        setSubscription(tier as any, false);
        return true;
      }

      const { customerInfo } = await Purchases.purchasePackage(purchasesPackage);
      const activeEntitlements = customerInfo.entitlements.active;
      const setSubscription = useUserStore.getState().setSubscription;

      if (activeEntitlements['Ultra'] !== undefined) {
        setSubscription('ULTRA', activeEntitlements['Ultra'].periodType === 'TRIAL');
      } else if (activeEntitlements['Premium'] !== undefined) {
        setSubscription('PREMIUM', activeEntitlements['Premium'].periodType === 'TRIAL');
      } else {
        setSubscription('FREE', false);
      }

      return true;
    } catch (error: any) {
      if (!error.userCancelled) {
        console.error('Erro na compra:', error);
      }
      return false;
    }
  }

  static async restorePurchases(): Promise<boolean> {
    try {
      if (Platform.OS === 'web') return true;

      const customerInfo = await Purchases.restorePurchases();
      const activeEntitlements = customerInfo.entitlements.active;
      const setSubscription = useUserStore.getState().setSubscription;

      if (activeEntitlements['Ultra'] !== undefined) {
        setSubscription('ULTRA', activeEntitlements['Ultra'].periodType === 'TRIAL');
      } else if (activeEntitlements['Premium'] !== undefined) {
        setSubscription('PREMIUM', activeEntitlements['Premium'].periodType === 'TRIAL');
      } else {
        setSubscription('FREE', false);
      }

      return true;
    } catch (error) {
      console.error('Erro ao restaurar compras:', error);
      return false;
    }
  }
}

import { Injectable, Logger } from '@nestjs/common';
import { Profile, ProfileType } from '../../entities/profile.entity';
import { Fingerprint, FingerprintType } from '../../entities/fingerprint.entity';
import { faker } from '@faker-js/faker';
import { UserAgent } from 'user-agents';
import * as crypto from 'crypto';

@Injectable()
export class GeneratorService {
  private readonly logger = new Logger(GeneratorService.name);

  // Конфигурация для разных типов устройств
  private readonly deviceConfigs = {
    [ProfileType.DESKTOP]: {
      screenSizes: [
        { width: 1920, height: 1080 },
        { width: 1366, height: 768 },
        { width: 1536, height: 864 },
        { width: 1440, height: 900 },
        { width: 1280, height: 720 },
      ],
      platforms: ['Windows', 'macOS', 'Linux'],
      browsers: ['Chrome', 'Firefox', 'Safari', 'Edge'],
    },
    [ProfileType.MOBILE]: {
      screenSizes: [
        { width: 375, height: 667 },
        { width: 414, height: 896 },
        { width: 390, height: 844 },
        { width: 360, height: 640 },
        { width: 412, height: 915 },
      ],
      platforms: ['Android', 'iOS'],
      browsers: ['Chrome Mobile', 'Safari Mobile', 'Samsung Internet'],
    },
    [ProfileType.TABLET]: {
      screenSizes: [
        { width: 768, height: 1024 },
        { width: 810, height: 1080 },
        { width: 834, height: 1194 },
        { width: 1024, height: 1366 },
      ],
      platforms: ['Android', 'iOS'],
      browsers: ['Chrome Mobile', 'Safari Mobile'],
    },
  };

  // Конфигурация стран и языков
  private readonly countryConfigs = {
    US: { language: 'en-US', timezone: 'America/New_York' },
    GB: { language: 'en-GB', timezone: 'Europe/London' },
    DE: { language: 'de-DE', timezone: 'Europe/Berlin' },
    FR: { language: 'fr-FR', timezone: 'Europe/Paris' },
    CA: { language: 'en-CA', timezone: 'America/Toronto' },
    AU: { language: 'en-AU', timezone: 'Australia/Sydney' },
    JP: { language: 'ja-JP', timezone: 'Asia/Tokyo' },
    CN: { language: 'zh-CN', timezone: 'Asia/Shanghai' },
    RU: { language: 'ru-RU', timezone: 'Europe/Moscow' },
    BR: { language: 'pt-BR', timezone: 'America/Sao_Paulo' },
  };

  /**
   * Генерирует данные профиля
   */
  async generateProfileData(options: {
    type?: ProfileType;
    country?: string;
  }): Promise<Partial<Profile>> {
    const { type = ProfileType.DESKTOP, country = 'US' } = options;
    const config = this.deviceConfigs[type];
    const countryConfig = this.countryConfigs[country] || this.countryConfigs.US;

    // Генерируем случайные данные
    const screenSize = this.getRandomElement(config.screenSizes);
    const platform = this.getRandomElement(config.platforms);
    const browser = this.getRandomElement(config.browsers);

    // Генерируем User Agent
    const userAgent = this.generateUserAgent(type, platform, browser);

    // Генерируем браузерные данные
    const browserData = this.generateBrowserData(platform, browser);

    return {
      userAgent,
      country,
      city: faker.location.city(),
      region: faker.location.state(),
      timezone: countryConfig.timezone,
      language: countryConfig.language,
      platform,
      browserName: browserData.name,
      browserVersion: browserData.version,
      osName: browserData.osName,
      osVersion: browserData.osVersion,
      screenWidth: screenSize.width,
      screenHeight: screenSize.height,
      colorDepth: this.getRandomElement([24, 32]),
      pixelRatio: this.getRandomElement([1.0, 1.25, 1.5, 2.0]),
      hardwareConcurrency: this.getRandomElement([2, 4, 6, 8, 12, 16]),
      deviceMemory: this.getRandomElement([2, 4, 8, 16, 32]),
      webglVendor: this.generateWebGLVendor(),
      webglRenderer: this.generateWebGLRenderer(),
      fonts: this.generateFonts(type),
      plugins: this.generatePlugins(type),
      doNotTrack: Math.random() > 0.7,
      adBlocker: Math.random() > 0.8,
      metadata: {
        riskScore: Math.random() * 0.3, // Низкий риск для новых профилей
        uniqueness: Math.random() * 0.2 + 0.8, // Высокая уникальность
      },
    };
  }

  /**
   * Генерирует отпечатки для профиля
   */
  async generateFingerprints(profile: Profile): Promise<Partial<Fingerprint>[]> {
    const fingerprints: Partial<Fingerprint>[] = [];

    // Canvas fingerprint
    const canvasFingerprint = this.generateCanvasFingerprint(profile);
    fingerprints.push({
      type: FingerprintType.CANVAS,
      fingerprintHash: this.hashFingerprint(canvasFingerprint),
      data: canvasFingerprint,
      uniquenessScore: Math.random() * 0.2 + 0.8,
      riskScore: Math.random() * 0.3,
      isUnique: true,
    });

    // Audio fingerprint
    const audioFingerprint = this.generateAudioFingerprint(profile);
    fingerprints.push({
      type: FingerprintType.AUDIO,
      fingerprintHash: this.hashFingerprint(audioFingerprint),
      data: audioFingerprint,
      uniquenessScore: Math.random() * 0.2 + 0.8,
      riskScore: Math.random() * 0.3,
      isUnique: true,
    });

    // WebGL fingerprint
    const webglFingerprint = this.generateWebGLFingerprint(profile);
    fingerprints.push({
      type: FingerprintType.WEBGL,
      fingerprintHash: this.hashFingerprint(webglFingerprint),
      data: webglFingerprint,
      uniquenessScore: Math.random() * 0.2 + 0.8,
      riskScore: Math.random() * 0.3,
      isUnique: true,
    });

    // Fonts fingerprint
    const fontsFingerprint = this.generateFontsFingerprint(profile);
    fingerprints.push({
      type: FingerprintType.FONTS,
      fingerprintHash: this.hashFingerprint(fontsFingerprint),
      data: fontsFingerprint,
      uniquenessScore: Math.random() * 0.2 + 0.8,
      riskScore: Math.random() * 0.3,
      isUnique: true,
    });

    // Composite fingerprint
    const compositeFingerprint = this.generateCompositeFingerprint(profile);
    fingerprints.push({
      type: FingerprintType.COMPOSITE,
      fingerprintHash: this.hashFingerprint(compositeFingerprint),
      data: compositeFingerprint,
      uniquenessScore: Math.random() * 0.2 + 0.8,
      riskScore: Math.random() * 0.3,
      isUnique: true,
    });

    return fingerprints;
  }

  /**
   * Генерирует User Agent
   */
  private generateUserAgent(type: ProfileType, platform: string, browser: string): string {
    const userAgent = new UserAgent({
      deviceCategory: type === ProfileType.MOBILE ? 'mobile' : 'desktop',
      platform: platform.toLowerCase(),
    });

    return userAgent.toString();
  }

  /**
   * Генерирует данные браузера
   */
  private generateBrowserData(platform: string, browser: string): {
    name: string;
    version: string;
    osName: string;
    osVersion: string;
  } {
    const versions = {
      Chrome: ['120.0.6099.109', '119.0.6045.159', '118.0.5993.88'],
      Firefox: ['121.0', '120.0', '119.0'],
      Safari: ['17.1', '17.0', '16.6'],
      Edge: ['120.0.2210.91', '119.0.2151.97'],
    };

    const osVersions = {
      Windows: ['11', '10', '10.0.19045'],
      macOS: ['14.1', '14.0', '13.6'],
      Linux: ['Ubuntu 22.04', 'Ubuntu 20.04', 'CentOS 8'],
      Android: ['14', '13', '12'],
      iOS: ['17.1', '17.0', '16.6'],
    };

    return {
      name: browser,
      version: this.getRandomElement(versions[browser] || versions.Chrome),
      osName: platform,
      osVersion: this.getRandomElement(osVersions[platform] || osVersions.Windows),
    };
  }

  /**
   * Генерирует WebGL vendor
   */
  private generateWebGLVendor(): string {
    const vendors = [
      'Google Inc.',
      'Mozilla',
      'Apple Inc.',
      'Microsoft Corporation',
      'Intel Inc.',
      'NVIDIA Corporation',
      'AMD',
    ];
    return this.getRandomElement(vendors);
  }

  /**
   * Генерирует WebGL renderer
   */
  private generateWebGLRenderer(): string {
    const renderers = [
      'ANGLE (Intel HD Graphics 620 Direct3D11 vs_5_0 ps_5_0)',
      'ANGLE (NVIDIA GeForce GTX 1060 Direct3D11 vs_5_0 ps_5_0)',
      'ANGLE (AMD Radeon RX 580 Direct3D11 vs_5_0 ps_5_0)',
      'WebKit WebGL',
      'Mozilla WebGL',
    ];
    return this.getRandomElement(renderers);
  }

  /**
   * Генерирует список шрифтов
   */
  private generateFonts(type: ProfileType): string[] {
    const baseFonts = [
      'Arial',
      'Helvetica',
      'Times New Roman',
      'Courier New',
      'Verdana',
      'Georgia',
      'Palatino',
      'Garamond',
      'Bookman',
      'Comic Sans MS',
      'Trebuchet MS',
      'Arial Black',
      'Impact',
    ];

    const additionalFonts = type === ProfileType.MOBILE ? [
      'Roboto',
      'San Francisco',
      'Helvetica Neue',
    ] : [
      'Calibri',
      'Cambria',
      'Candara',
      'Consolas',
      'Constantia',
      'Corbel',
      'Franklin Gothic Medium',
      'Lucida Console',
      'Lucida Sans Unicode',
      'Microsoft Sans Serif',
      'Segoe UI',
      'Tahoma',
    ];

    const allFonts = [...baseFonts, ...additionalFonts];
    const fontCount = Math.floor(Math.random() * 10) + 5; // 5-15 шрифтов

    return this.getRandomElements(allFonts, fontCount);
  }

  /**
   * Генерирует список плагинов
   */
  private generatePlugins(type: ProfileType): any[] {
    const basePlugins = [
      { name: 'Chrome PDF Plugin', filename: 'internal-pdf-viewer' },
      { name: 'Chrome PDF Viewer', filename: 'mhjfbmdgcfjbbpaeojofohoefgiehjai' },
      { name: 'Native Client', filename: 'internal-nacl-plugin' },
    ];

    const additionalPlugins = type === ProfileType.MOBILE ? [] : [
      { name: 'Adobe Flash Player', filename: 'pepflashplayer.dll' },
      { name: 'Java Deployment Toolkit', filename: 'npdeploytk.dll' },
      { name: 'Java(TM) Platform SE', filename: 'npjp2.dll' },
      { name: 'Microsoft Silverlight', filename: 'npctrl.dll' },
      { name: 'Shockwave Flash', filename: 'NPSWF32.dll' },
    ];

    const allPlugins = [...basePlugins, ...additionalPlugins];
    const pluginCount = Math.floor(Math.random() * 3) + 2; // 2-5 плагинов

    return this.getRandomElements(allPlugins, pluginCount);
  }

  /**
   * Генерирует Canvas fingerprint
   */
  private generateCanvasFingerprint(profile: Profile): string {
    // Симулируем Canvas fingerprint на основе характеристик профиля
    const canvasData = {
      screen: `${profile.screenWidth}x${profile.screenHeight}`,
      colorDepth: profile.colorDepth,
      pixelRatio: profile.pixelRatio,
      browser: `${profile.browserName} ${profile.browserVersion}`,
      os: `${profile.osName} ${profile.osVersion}`,
      timezone: profile.timezone,
      language: profile.language,
    };

    return JSON.stringify(canvasData);
  }

  /**
   * Генерирует Audio fingerprint
   */
  private generateAudioFingerprint(profile: Profile): string {
    // Симулируем Audio fingerprint
    const audioData = {
      sampleRate: 44100,
      maxChannelCount: 2,
      numberOfInputs: 1,
      numberOfOutputs: 1,
      channelCount: 2,
      channelCountMode: 'max',
      channelInterpretation: 'speakers',
      browser: profile.browserName,
      os: profile.osName,
    };

    return JSON.stringify(audioData);
  }

  /**
   * Генерирует WebGL fingerprint
   */
  private generateWebGLFingerprint(profile: Profile): string {
    const webglData = {
      vendor: profile.webglVendor,
      renderer: profile.webglRenderer,
      version: 'WebGL 1.0',
      shadingLanguageVersion: 'WebGL GLSL ES 1.0',
      extensions: [
        'ANGLE_instanced_arrays',
        'EXT_blend_minmax',
        'EXT_color_buffer_half_float',
        'EXT_disjoint_timer_query',
        'EXT_frag_depth',
        'EXT_shader_texture_lod',
        'EXT_texture_filter_anisotropic',
        'WEBKIT_EXT_texture_filter_anisotropic',
        'EXT_sRGB',
        'OES_element_index_uint',
        'OES_standard_derivatives',
        'OES_texture_float',
        'OES_texture_half_float',
        'OES_vertex_array_object',
        'WEBGL_color_buffer_float',
        'WEBGL_compressed_texture_s3tc',
        'WEBGL_debug_renderer_info',
        'WEBGL_debug_shaders',
        'WEBGL_depth_texture',
        'WEBGL_draw_buffers',
        'WEBGL_lose_context',
      ],
      screen: `${profile.screenWidth}x${profile.screenHeight}`,
    };

    return JSON.stringify(webglData);
  }

  /**
   * Генерирует Fonts fingerprint
   */
  private generateFontsFingerprint(profile: Profile): string {
    return JSON.stringify({
      fonts: profile.fonts,
      browser: profile.browserName,
      os: profile.osName,
    });
  }

  /**
   * Генерирует Composite fingerprint
   */
  private generateCompositeFingerprint(profile: Profile): string {
    const compositeData = {
      userAgent: profile.userAgent,
      screen: `${profile.screenWidth}x${profile.screenHeight}`,
      colorDepth: profile.colorDepth,
      pixelRatio: profile.pixelRatio,
      timezone: profile.timezone,
      language: profile.language,
      platform: profile.platform,
      hardwareConcurrency: profile.hardwareConcurrency,
      deviceMemory: profile.deviceMemory,
      doNotTrack: profile.doNotTrack,
      adBlocker: profile.adBlocker,
      webglVendor: profile.webglVendor,
      webglRenderer: profile.webglRenderer,
      fonts: profile.fonts,
      plugins: profile.plugins,
    };

    return JSON.stringify(compositeData);
  }

  /**
   * Хеширует отпечаток
   */
  private hashFingerprint(data: string): string {
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  /**
   * Получает случайный элемент из массива
   */
  private getRandomElement<T>(array: T[]): T {
    return array[Math.floor(Math.random() * array.length)];
  }

  /**
   * Получает случайные элементы из массива
   */
  private getRandomElements<T>(array: T[], count: number): T[] {
    const shuffled = [...array].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  }
}

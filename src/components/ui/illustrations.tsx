/* eslint-disable @next/next/no-img-element */
import * as React from 'react';

// Set 1 Assets (Invoice, Check, Paper, Empty Box)
const s1_imgVector = '/images/illustrations/s1_imgVector.svg';
const s1_imgVector1 = '/images/illustrations/s1_imgVector1.svg';
const s1_imgVector2 = '/images/illustrations/s1_imgVector2.svg';
const s1_imgVector3 = '/images/illustrations/s1_imgVector3.svg';
const s1_imgGroup = '/images/illustrations/s1_imgGroup.svg';
const s1_imgGroup1 = '/images/illustrations/s1_imgGroup1.svg';
const s1_imgVector4 = '/images/illustrations/s1_imgVector4.svg';
const s1_imgVector5 = '/images/illustrations/s1_imgVector5.svg';
const s1_imgVector6 = '/images/illustrations/s1_imgVector6.svg';
const s1_imgGroup2 = '/images/illustrations/s1_imgGroup2.svg';
const s1_imgGroup3 = '/images/illustrations/s1_imgGroup3.svg';
const s1_imgGroup4 = '/images/illustrations/s1_imgGroup4.svg';
const s1_imgFrame1 = '/images/illustrations/s1_imgFrame1.svg';
const s1_imgVectorStroke = '/images/illustrations/s1_imgVectorStroke.svg';
const s1_imgVector7 = '/images/illustrations/s1_imgVector7.svg';
const s1_imgGroup5 = '/images/illustrations/s1_imgGroup5.svg';
const s1_imgGroup6 = '/images/illustrations/s1_imgGroup6.svg';
const s1_imgVector8 = '/images/illustrations/s1_imgVector8.svg';
const s1_imgGroup7 = '/images/illustrations/s1_imgGroup7.svg';

// Set 2 Assets (Cart, Invoice2, Payment, Establishment)
const s2_imgVector = '/images/illustrations/s2_imgVector.svg';
const s2_imgVector1 = '/images/illustrations/s2_imgVector1.svg';
const s2_imgVector2 = '/images/illustrations/s2_imgVector2.svg';
const s2_imgVector3 = '/images/illustrations/s2_imgVector3.svg';
const s2_imgVector4 = '/images/illustrations/s2_imgVector4.svg';
const s2_imgVector5 = '/images/illustrations/s2_imgVector5.svg';
const s2_imgVector6 = '/images/illustrations/s2_imgVector6.svg';
const s2_imgVector7 = '/images/illustrations/s2_imgVector7.svg';
const s2_imgVector8 = '/images/illustrations/s2_imgVector8.svg';
const s2_imgVector9 = '/images/illustrations/s2_imgVector9.svg';
const s2_imgVector10 = '/images/illustrations/s2_imgVector10.svg';
const s2_imgVector11 = '/images/illustrations/s2_imgVector11.svg';
const s2_imgVector12 = '/images/illustrations/s2_imgVector12.svg';
const s2_imgVector13 = '/images/illustrations/s2_imgVector13.svg';
const s2_imgVector14 = '/images/illustrations/s2_imgVector14.svg';
const s2_imgVector15 = '/images/illustrations/s2_imgVector15.svg';
const s2_imgVector16 = '/images/illustrations/s2_imgVector16.svg';
const s2_imgVector17 = '/images/illustrations/s2_imgVector17.svg';
const s2_imgVector18 = '/images/illustrations/s2_imgVector18.svg';
const s2_imgVector19 = '/images/illustrations/s2_imgVector19.svg';
const s2_imgVector20 = '/images/illustrations/s2_imgVector20.svg';
const s2_imgVector21 = '/images/illustrations/s2_imgVector21.svg';
const s2_imgVector22 = '/images/illustrations/s2_imgVector22.svg';
const s2_imgVector23 = '/images/illustrations/s2_imgVector23.svg';
const s2_imgVector24 = '/images/illustrations/s2_imgVector24.svg';
const s2_imgVector25 = '/images/illustrations/s2_imgVector25.svg';
const s2_imgVector26 = '/images/illustrations/s2_imgVector26.svg';
const s2_imgVector27 = '/images/illustrations/s2_imgVector27.svg';
const s2_imgVector28 = '/images/illustrations/s2_imgVector28.svg';
const s2_imgVector29 = '/images/illustrations/s2_imgVector29.svg';
const s2_imgVector30 = '/images/illustrations/s2_imgVector30.svg';
const s2_imgVector31 = '/images/illustrations/s2_imgVector31.svg';
const s2_imgVector32 = '/images/illustrations/s2_imgVector32.svg';
const s2_imgVector33 = '/images/illustrations/s2_imgVector33.svg';
const s2_imgVector34 = '/images/illustrations/s2_imgVector34.svg';
const s2_imgVector35 = '/images/illustrations/s2_imgVector35.svg';
const s2_imgVector36 = '/images/illustrations/s2_imgVector36.svg';
const s2_imgVector37 = '/images/illustrations/s2_imgVector37.svg';
const s2_imgVector38 = '/images/illustrations/s2_imgVector38.svg';
const s2_imgVector39 = '/images/illustrations/s2_imgVector39.svg';
const s2_imgVector40 = '/images/illustrations/s2_imgVector40.svg';
const s2_imgVector41 = '/images/illustrations/s2_imgVector41.svg';
const s2_imgVector42 = '/images/illustrations/s2_imgVector42.svg';
const s2_imgVector43 = '/images/illustrations/s2_imgVector43.svg';
const s2_imgVector44 = '/images/illustrations/s2_imgVector44.svg';
const s2_imgVector45 = '/images/illustrations/s2_imgVector45.svg';
const s2_imgVector46 = '/images/illustrations/s2_imgVector46.svg';
const s2_imgVector47 = '/images/illustrations/s2_imgVector47.svg';
const s2_imgVector48 = '/images/illustrations/s2_imgVector48.svg';
const s2_imgVector49 = '/images/illustrations/s2_imgVector49.svg';
const s2_imgVector50 = '/images/illustrations/s2_imgVector50.svg';
const s2_imgVector51 = '/images/illustrations/s2_imgVector51.svg';
const s2_imgVector52 = '/images/illustrations/s2_imgVector52.svg';
const s2_imgVector53 = '/images/illustrations/s2_imgVector53.svg';
const s2_imgVector54 = '/images/illustrations/s2_imgVector54.svg';
const s2_imgVector55 = '/images/illustrations/s2_imgVector55.svg';
const s2_imgVector56 = '/images/illustrations/s2_imgVector56.svg';
const s2_imgVector57 = '/images/illustrations/s2_imgVector57.svg';
const s2_imgVector58 = '/images/illustrations/s2_imgVector58.svg';
const s2_imgVector59 = '/images/illustrations/s2_imgVector59.svg';
const s2_imgVector60 = '/images/illustrations/s2_imgVector60.svg';
const s2_imgVector61 = '/images/illustrations/s2_imgVector61.svg';
const s2_imgVector62 = '/images/illustrations/s2_imgVector62.svg';
const s2_imgVector63 = '/images/illustrations/s2_imgVector63.svg';
const s2_imgVector64 = '/images/illustrations/s2_imgVector64.svg';
const s2_imgVector65 = '/images/illustrations/s2_imgVector65.svg';
const s2_imgVector66 = '/images/illustrations/s2_imgVector66.svg';
const s2_imgVector67 = '/images/illustrations/s2_imgVector67.svg';
const s2_imgVector68 = '/images/illustrations/s2_imgVector68.svg';
const s2_imgVector69 = '/images/illustrations/s2_imgVector69.svg';
const s2_imgVector70 = '/images/illustrations/s2_imgVector70.svg';
const s2_imgVector71 = '/images/illustrations/s2_imgVector71.svg';
const s2_imgVector72 = '/images/illustrations/s2_imgVector72.svg';
const s2_imgVector73 = '/images/illustrations/s2_imgVector73.svg';
const s2_imgVector74 = '/images/illustrations/s2_imgVector74.svg';
const s2_imgVector75 = '/images/illustrations/s2_imgVector75.svg';
const s2_imgVector76 = '/images/illustrations/s2_imgVector76.svg';
const s2_imgVector77 = '/images/illustrations/s2_imgVector77.svg';
const s2_imgVector78 = '/images/illustrations/s2_imgVector78.svg';
const s2_imgVector79 = '/images/illustrations/s2_imgVector79.svg';
const s2_imgVector80 = '/images/illustrations/s2_imgVector80.svg';
const s2_imgVector81 = '/images/illustrations/s2_imgVector81.svg';
const s2_imgVector82 = '/images/illustrations/s2_imgVector82.svg';
const s2_imgVector83 = '/images/illustrations/s2_imgVector83.svg';
const s2_imgVector84 = '/images/illustrations/s2_imgVector84.svg';
const s2_imgVector85 = '/images/illustrations/s2_imgVector85.svg';
const s2_imgVector86 = '/images/illustrations/s2_imgVector86.svg';
const s2_imgVector87 = '/images/illustrations/s2_imgVector87.svg';
const s2_imgVector88 = '/images/illustrations/s2_imgVector88.svg';
const s2_imgVector89 = '/images/illustrations/s2_imgVector89.svg';
const s2_imgVector90 = '/images/illustrations/s2_imgVector90.svg';
const s2_imgVector91 = '/images/illustrations/s2_imgVector91.svg';
const s2_imgVector92 = '/images/illustrations/s2_imgVector92.svg';
const s2_imgVector93 = '/images/illustrations/s2_imgVector93.svg';
const s2_imgVector94 = '/images/illustrations/s2_imgVector94.svg';
const s2_imgVector95 = '/images/illustrations/s2_imgVector95.svg';
const s2_imgVector96 = '/images/illustrations/s2_imgVector96.svg';
const s2_imgVector97 = '/images/illustrations/s2_imgVector97.svg';
const s2_imgVector98 = '/images/illustrations/s2_imgVector98.svg';
const s2_imgVector99 = '/images/illustrations/s2_imgVector99.svg';
const s2_imgVector100 = '/images/illustrations/s2_imgVector100.svg';
const s2_imgVector101 = '/images/illustrations/s2_imgVector101.svg';
const s2_imgVector102 = '/images/illustrations/s2_imgVector102.svg';
const s2_imgVector103 = '/images/illustrations/s2_imgVector103.svg';
const s2_imgVector104 = '/images/illustrations/s2_imgVector104.svg';
const s2_imgVector105 = '/images/illustrations/s2_imgVector105.svg';
const s2_imgVector106 = '/images/illustrations/s2_imgVector106.svg';
const s2_imgVector107 = '/images/illustrations/s2_imgVector107.svg';
const s2_imgVector108 = '/images/illustrations/s2_imgVector108.svg';
const s2_imgVector109 = '/images/illustrations/s2_imgVector109.svg';
const s2_imgVector110 = '/images/illustrations/s2_imgVector110.svg';
const s2_imgVector111 = '/images/illustrations/s2_imgVector111.svg';
const s2_imgVector112 = '/images/illustrations/s2_imgVector112.svg';
const s2_imgVector113 = '/images/illustrations/s2_imgVector113.svg';
const s2_imgVector114 = '/images/illustrations/s2_imgVector114.svg';
const s2_imgVector115 = '/images/illustrations/s2_imgVector115.svg';
const s2_imgVector116 = '/images/illustrations/s2_imgVector116.svg';
const s2_imgVector117 = '/images/illustrations/s2_imgVector117.svg';

export type IllustrationsProps = {
  type?:
    | 'Empty Box'
    | 'Invoice'
    | 'Invoice Check'
    | 'Paper'
    | 'cart'
    | 'invoice-payment' // Renamed from "invoice" to avoid conflict, or just "invoice-2"
    | 'payment'
    | 'establishment';
  showBg?: boolean; // Only for Set 2
};

export function Illustrations({ type = 'Empty Box', showBg = true }: IllustrationsProps) {
  // Set 1 Implementation
  if (type === 'Invoice') {
    return (
      <div
        className="relative h-[113.309px] w-[157px]"
        data-name="Type=Invoice"
        data-node-id="1069:1585"
      >
        <div className="absolute inset-[4.73%_14.23%]" data-name="Vector" data-node-id="1069:1480">
          <img alt="" className="block size-full max-w-none" src={s1_imgVector} />
        </div>
        <div
          className="absolute inset-[10.08%_26.49%_10.21%_26.4%] contents"
          data-name="Group"
          data-node-id="1069:1481"
        >
          <div className="absolute inset-[12.46%_26.49%_10.21%_28.02%] flex items-center justify-center">
            <div className="h-[82.932px] w-[65.354px] flex-none rotate-[4.33deg]">
              <div className="relative size-full" data-name="Vector" data-node-id="1069:1482">
                <img alt="" className="block size-full max-w-none" src={s1_imgVector1} />
              </div>
            </div>
          </div>
          <div className="absolute inset-[11.19%_27.4%_11.48%_27.11%] flex items-center justify-center">
            <div className="h-[82.932px] w-[65.354px] flex-none rotate-[4.33deg]">
              <div className="relative size-full" data-name="Vector" data-node-id="1069:1483">
                <img alt="" className="block size-full max-w-none" src={s1_imgVector2} />
              </div>
            </div>
          </div>
          <div
            className="absolute inset-[10.08%_27.93%_12.34%_26.4%]"
            data-name="Vector"
            data-node-id="1069:1484"
          >
            <img alt="" className="block size-full max-w-none" src={s1_imgVector3} />
          </div>
          <div
            className="absolute inset-[14.44%_62.03%_79.45%_33.57%] contents"
            data-name="Group"
            data-node-id="1069:1485"
          >
            <div
              className="absolute inset-[14.44%_62.03%_79.45%_33.57%]"
              data-name="Group"
              data-node-id="1069:1486"
            >
              <img alt="" className="block size-full max-w-none" src={s1_imgGroup} />
            </div>
            <div
              className="absolute inset-[15.23%_62.99%_79.96%_34.37%]"
              data-name="Group"
              data-node-id="1069:1509"
            >
              <img alt="" className="block size-full max-w-none" src={s1_imgGroup1} />
            </div>
          </div>
          <div
            className="absolute inset-[22.06%_30.04%_48.44%_31.16%]"
            data-name="Vector"
            data-node-id="1069:1542"
          >
            <img alt="" className="block size-full max-w-none" src={s1_imgVector4} />
          </div>
          <div
            className="absolute inset-[54.26%_31.8%_23.98%_29.83%]"
            data-name="Vector"
            data-node-id="1069:1543"
          >
            <img alt="" className="block size-full max-w-none" src={s1_imgVector5} />
          </div>
          <div
            className="absolute inset-[50.92%_31.85%_44.48%_31.23%]"
            data-name="Vector"
            data-node-id="1069:1544"
          >
            <img alt="" className="block size-full max-w-none" src={s1_imgVector6} />
          </div>
          <div
            className="absolute inset-[19.74%_30.48%_76.3%_56.69%]"
            data-name="Group"
            data-node-id="1069:1545"
          >
            <img alt="" className="block size-full max-w-none" src={s1_imgGroup2} />
          </div>
          <div
            className="absolute inset-[74.18%_44.47%_17.51%_30.04%]"
            data-name="Group"
            data-node-id="1069:1552"
          >
            <div className="absolute inset-[-3.99%_-0.62%_-2.65%_-0.94%]">
              <img alt="" className="block size-full max-w-none" src={s1_imgGroup3} />
            </div>
          </div>
          <div
            className="absolute inset-[26.96%_34.42%_31.33%_32.81%]"
            data-name="Group"
            data-node-id="1069:1575"
          >
            <img alt="" className="block size-full max-w-none" src={s1_imgGroup4} />
          </div>
        </div>
      </div>
    );
  }
  if (type === 'Invoice Check') {
    return (
      <div
        className="relative h-[113.309px] w-[157px]"
        data-name="Type=Invoice Check"
        data-node-id="1069:1587"
      >
        <div className="absolute inset-[4.73%_14.23%]" data-name="Vector" data-node-id="1069:1588">
          <img alt="" className="block size-full max-w-none" src={s1_imgVector} />
        </div>
        <div
          className="absolute inset-[10.08%_26.49%_10.21%_26.4%] contents"
          data-name="Group"
          data-node-id="1069:1589"
        >
          <div className="absolute inset-[12.46%_26.49%_10.21%_28.02%] flex items-center justify-center">
            <div className="h-[82.932px] w-[65.354px] flex-none rotate-[4.33deg]">
              <div className="relative size-full" data-name="Vector" data-node-id="1069:1590">
                <img alt="" className="block size-full max-w-none" src={s1_imgVector1} />
              </div>
            </div>
          </div>
          <div className="absolute inset-[11.19%_27.4%_11.48%_27.11%] flex items-center justify-center">
            <div className="h-[82.932px] w-[65.354px] flex-none rotate-[4.33deg]">
              <div className="relative size-full" data-name="Vector" data-node-id="1069:1591">
                <img alt="" className="block size-full max-w-none" src={s1_imgVector2} />
              </div>
            </div>
          </div>
          <div
            className="absolute inset-[10.08%_27.93%_12.34%_26.4%]"
            data-name="Vector"
            data-node-id="1069:1592"
          >
            <img alt="" className="block size-full max-w-none" src={s1_imgVector3} />
          </div>
          <div
            className="absolute inset-[14.44%_62.03%_79.45%_33.57%] contents"
            data-name="Group"
            data-node-id="1069:1593"
          >
            <div
              className="absolute inset-[14.44%_62.03%_79.45%_33.57%]"
              data-name="Group"
              data-node-id="1069:1594"
            >
              <img alt="" className="block size-full max-w-none" src={s1_imgGroup} />
            </div>
            <div
              className="absolute inset-[15.23%_62.99%_79.96%_34.37%]"
              data-name="Group"
              data-node-id="1069:1617"
            >
              <img alt="" className="block size-full max-w-none" src={s1_imgGroup1} />
            </div>
          </div>
          <div
            className="absolute inset-[22.06%_30.04%_48.44%_31.16%]"
            data-name="Vector"
            data-node-id="1069:1650"
          >
            <img alt="" className="block size-full max-w-none" src={s1_imgVector4} />
          </div>
          <div
            className="absolute inset-[54.26%_31.8%_23.98%_29.83%]"
            data-name="Vector"
            data-node-id="1069:1651"
          >
            <img alt="" className="block size-full max-w-none" src={s1_imgVector5} />
          </div>
          <div
            className="absolute inset-[50.92%_31.85%_44.48%_31.23%]"
            data-name="Vector"
            data-node-id="1069:1652"
          >
            <img alt="" className="block size-full max-w-none" src={s1_imgVector6} />
          </div>
          <div
            className="absolute inset-[19.74%_30.48%_76.3%_56.69%]"
            data-name="Group"
            data-node-id="1069:1653"
          >
            <img alt="" className="block size-full max-w-none" src={s1_imgGroup2} />
          </div>
          <div
            className="absolute inset-[74.18%_44.47%_17.51%_30.04%]"
            data-name="Group"
            data-node-id="1069:1660"
          >
            <div className="absolute inset-[-3.99%_-0.62%_-2.65%_-0.94%]">
              <img alt="" className="block size-full max-w-none" src={s1_imgGroup3} />
            </div>
          </div>
          <div
            className="absolute inset-[26.96%_34.42%_31.33%_32.81%]"
            data-name="Group"
            data-node-id="1069:1683"
          >
            <img alt="" className="block size-full max-w-none" src={s1_imgGroup4} />
          </div>
        </div>
        <div
          className="absolute top-[55.94%] bottom-[11.24%] left-[calc(50%+35.64px)] aspect-[37.190277099609375/37.190277099609375] translate-x-[-50%] overflow-clip"
          data-node-id="1069:2135"
        >
          <img alt="" className="block size-full max-w-none" src={s1_imgFrame1} />
          <div
            className="absolute top-[24.81%] bottom-[24.77%] left-[calc(50%+-0.14px)] aspect-[16/11] translate-x-[-50%]"
            data-name="Vector (Stroke)"
            data-node-id="2403:26961"
          >
            <img alt="" className="block size-full max-w-none" src={s1_imgVectorStroke} />
          </div>
        </div>
      </div>
    );
  }
  if (type === 'Paper') {
    return (
      <div
        className="relative h-[113.309px] w-[157px]"
        data-name="Type=Paper"
        data-node-id="1069:2168"
      >
        <div className="absolute inset-[-9.59%_9.18%] flex items-center justify-center">
          <div className="h-[102.592px] w-[112.322px] flex-none rotate-[285deg]">
            <div className="relative size-full" data-name="Vector" data-node-id="1069:2140">
              <img alt="" className="block size-full max-w-none" src={s1_imgVector7} />
            </div>
          </div>
        </div>
        <div
          className="absolute inset-[14.29%_26.13%_14.78%_35.18%]"
          data-name="Group"
          data-node-id="1069:2141"
        >
          <img alt="" className="block size-full max-w-none" src={s1_imgGroup5} />
        </div>
        <div
          className="absolute inset-[24.05%_43.14%_21.16%_25.74%]"
          data-name="Group"
          data-node-id="1069:2162"
        >
          <img alt="" className="block size-full max-w-none" src={s1_imgGroup6} />
        </div>
      </div>
    );
  }
  if (type === 'Empty Box') {
    return (
      <div
        className="relative h-[132.514px] w-[157px]"
        data-name="Type=Empty Box"
        data-node-id="1067:21604"
      >
        <div
          className="absolute inset-[10.56%_5.1%_5.67%_3.82%]"
          data-name="Vector"
          data-node-id="1067:22096"
        >
          <img alt="" className="block size-full max-w-none" src={s1_imgVector8} />
        </div>
        <div
          className="absolute inset-[24.03%_13.89%_13.65%_14.48%]"
          data-name="Group"
          data-node-id="1067:21606"
        >
          <img alt="" className="block size-full max-w-none" src={s1_imgGroup7} />
        </div>
      </div>
    );
  }

  // Set 2 Implementation
  if (type === 'cart') {
    return (
      <div
        className="relative h-[144.473px] w-[149px]"
        data-name="Type=cart"
        data-node-id="1332:507"
      >
        <div
          className="absolute top-[0.13%] right-[0.3%] bottom-0 left-[2.84%] contents"
          data-name="Layer_1"
          data-node-id="1332:445"
        >
          {showBg && (
            <div
              className="absolute top-[0.13%] right-[0.3%] bottom-0 left-[2.84%] contents"
              data-name="Bubble"
              data-node-id="1332:511"
            >
              <div
                className="absolute top-[1.07%] right-[0.73%] bottom-0 left-[3.06%]"
                data-name="Vector"
                data-node-id="1332:242"
              >
                <div
                  className="absolute inset-0"
                  style={{ '--fill-0': 'rgba(251, 244, 255, 1)' } as React.CSSProperties}
                >
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector} />
                </div>
              </div>
              <div
                className="absolute inset-[0.13%_0.3%_0.24%_2.84%]"
                data-name="Vector"
                data-node-id="1332:243"
              >
                <div className="absolute inset-[-0.2%]">
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector1} />
                </div>
              </div>
            </div>
          )}
          <div
            className="absolute inset-[9.66%_0.75%_5.54%_4.25%] contents"
            data-name="Carrinho de compras 1"
            data-node-id="1332:481"
          >
            <div
              className="absolute inset-[31.48%_3.53%_26.05%_25.77%]"
              data-name="Vector"
              data-node-id="1332:482"
            >
              <img alt="" className="block size-full max-w-none" src={s2_imgVector2} />
            </div>
            <div
              className="absolute inset-[30.24%_4.48%_26.73%_25.74%]"
              data-name="Vector"
              data-node-id="1332:483"
            >
              <img alt="" className="block size-full max-w-none" src={s2_imgVector3} />
            </div>
            <div
              className="absolute inset-[28.73%_0.75%_65.85%_24.4%]"
              data-name="Vector"
              data-node-id="1332:484"
            >
              <img alt="" className="block size-full max-w-none" src={s2_imgVector4} />
            </div>
            <div
              className="absolute inset-[27.47%_1.68%_66.37%_25.13%]"
              data-name="Vector"
              data-node-id="1332:485"
            >
              <img alt="" className="block size-full max-w-none" src={s2_imgVector5} />
            </div>
            <div
              className="absolute inset-[80.32%_48.92%_5.54%_37.32%]"
              data-name="Vector"
              data-node-id="1332:486"
            >
              <img alt="" className="block size-full max-w-none" src={s2_imgVector6} />
            </div>
            <div
              className="absolute inset-[83.52%_53.79%_8.74%_38.68%]"
              data-name="Vector"
              data-node-id="1332:487"
            >
              <img alt="" className="block size-full max-w-none" src={s2_imgVector7} />
            </div>
            <div
              className="absolute inset-[80.32%_12.81%_5.54%_73.44%]"
              data-name="Vector"
              data-node-id="1332:488"
            >
              <img alt="" className="block size-full max-w-none" src={s2_imgVector8} />
            </div>
            <div
              className="absolute inset-[83.06%_17.24%_9.19%_75.23%]"
              data-name="Vector"
              data-node-id="1332:489"
            >
              <img alt="" className="block size-full max-w-none" src={s2_imgVector9} />
            </div>
            <div
              className="absolute inset-[79.47%_49.86%_5.6%_35.62%]"
              data-name="Vector"
              data-node-id="1332:490"
            >
              <img alt="" className="block size-full max-w-none" src={s2_imgVector10} />
            </div>
            <div
              className="absolute inset-[82.68%_52.98%_8.81%_38.74%]"
              data-name="Vector"
              data-node-id="1332:491"
            >
              <img alt="" className="block size-full max-w-none" src={s2_imgVector11} />
            </div>
            <div
              className="absolute inset-[79.47%_13.31%_5.6%_72.18%]"
              data-name="Vector"
              data-node-id="1332:492"
            >
              <img alt="" className="block size-full max-w-none" src={s2_imgVector12} />
            </div>
            <div
              className="absolute inset-[82.68%_16.42%_8.81%_75.29%]"
              data-name="Vector"
              data-node-id="1332:493"
            >
              <img alt="" className="block size-full max-w-none" src={s2_imgVector13} />
            </div>
            <div
              className="absolute inset-[10.5%_11.91%_17.29%_4.25%]"
              data-name="Vector"
              data-node-id="1332:494"
            >
              <img alt="" className="block size-full max-w-none" src={s2_imgVector14} />
            </div>
            <div
              className="absolute inset-[9.66%_10.23%_17.36%_5.2%]"
              data-name="Vector"
              data-node-id="1332:495"
            >
              <img alt="" className="block size-full max-w-none" src={s2_imgVector15} />
            </div>
            <div
              className="absolute inset-[32.86%_58.16%_27.64%_37.87%]"
              data-name="Vector"
              data-node-id="1332:496"
            >
              <img alt="" className="block size-full max-w-none" src={s2_imgVector16} />
            </div>
            <div
              className="absolute inset-[32.86%_51.55%_28.22%_47.7%]"
              data-name="Vector"
              data-node-id="1332:497"
            >
              <img alt="" className="block size-full max-w-none" src={s2_imgVector17} />
            </div>
            <div
              className="absolute inset-[38.91%_17.49%_57.7%_28.37%]"
              data-name="Vector"
              data-node-id="1332:498"
            >
              <img alt="" className="block size-full max-w-none" src={s2_imgVector18} />
            </div>
            <div
              className="absolute inset-[51.1%_26.3%_46.46%_30.9%]"
              data-name="Vector"
              data-node-id="1332:499"
            >
              <img alt="" className="block size-full max-w-none" src={s2_imgVector19} />
            </div>
            <div
              className="absolute inset-[59.77%_11.97%_36.15%_43.83%]"
              data-name="Vector"
              data-node-id="1332:500"
            >
              <img alt="" className="block size-full max-w-none" src={s2_imgVector20} />
            </div>
            <div
              className="absolute inset-[32.87%_39.44%_29.22%_57.06%]"
              data-name="Vector"
              data-node-id="1332:501"
            >
              <img alt="" className="block size-full max-w-none" src={s2_imgVector21} />
            </div>
            <div
              className="absolute inset-[32.87%_30.5%_29.82%_67.19%]"
              data-name="Vector"
              data-node-id="1332:502"
            >
              <img alt="" className="block size-full max-w-none" src={s2_imgVector22} />
            </div>
            <div
              className="absolute inset-[32.95%_22.09%_30.56%_76.81%]"
              data-name="Vector"
              data-node-id="1332:503"
            >
              <img alt="" className="block size-full max-w-none" src={s2_imgVector23} />
            </div>
            <div
              className="absolute inset-[32.87%_12.89%_32.37%_84.22%]"
              data-name="Vector"
              data-node-id="1332:504"
            >
              <img alt="" className="block size-full max-w-none" src={s2_imgVector24} />
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (type === 'invoice-payment') {
    return (
      <div
        className="relative h-[148.567px] w-[149px]"
        data-name="Type=invoice"
        data-node-id="1332:506"
      >
        <div
          className="absolute inset-[0.51%_0.51%_-0.2%_0.51%] contents"
          data-name="Layer_1"
          data-node-id="1332:277"
        >
          <div
            className="absolute inset-[0.51%_0.51%_-0.2%_0.51%] contents"
            data-name="Group"
            data-node-id="1332:278"
          >
            {showBg && (
              <div
                className="absolute inset-[0.51%] contents"
                data-name="Bubble"
                data-node-id="1332:279"
              >
                <div className="absolute inset-[0.51%]" data-name="Vector" data-node-id="1332:280">
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector25} />
                </div>
                <div className="absolute inset-[0.51%]" data-name="Vector" data-node-id="1332:281">
                  <div
                    className="absolute inset-[-0.81%]"
                    style={
                      {
                        '--fill-0': 'rgba(251, 244, 255, 1)',
                        '--stroke-0': 'rgba(17, 31, 59, 1)',
                      } as React.CSSProperties
                    }
                  >
                    <img alt="" className="block size-full max-w-none" src={s2_imgVector26} />
                  </div>
                </div>
              </div>
            )}
            <div
              className="absolute inset-[3.49%_9.76%_-0.2%_11.31%] contents"
              data-name="Group"
              data-node-id="1332:282"
            >
              <div className="absolute inset-[6.23%_9.76%_-0.2%_13.87%] flex items-center justify-center">
                <div className="h-[132.13px] w-[104.118px] flex-none rotate-[4.33deg]">
                  <div className="relative size-full" data-name="Vector" data-node-id="1332:283">
                    <img alt="" className="block size-full max-w-none" src={s2_imgVector27} />
                  </div>
                </div>
              </div>
              <div className="absolute inset-[4.69%_11.3%_1.34%_12.33%] flex items-center justify-center">
                <div className="h-[132.13px] w-[104.118px] flex-none rotate-[4.33deg]">
                  <div className="relative size-full" data-name="Vector" data-node-id="1332:284">
                    <img alt="" className="block size-full max-w-none" src={s2_imgVector28} />
                  </div>
                </div>
              </div>
              <div className="absolute inset-[3.49%_12.32%_2.54%_11.31%] flex items-center justify-center">
                <div className="h-[132.13px] w-[104.118px] flex-none rotate-[4.332deg]">
                  <div className="relative size-full" data-name="Vector" data-node-id="1332:285">
                    <div className="absolute inset-[-0.42%_-0.53%]">
                      <img alt="" className="block size-full max-w-none" src={s2_imgVector29} />
                    </div>
                  </div>
                </div>
              </div>
              <div
                className="absolute inset-[8.79%_69.57%_84.08%_23.32%] contents"
                data-name="Group"
                data-node-id="1332:286"
              >
                <div
                  className="absolute inset-[8.79%_69.57%_84.08%_23.32%]"
                  data-name="Vector"
                  data-node-id="1332:287"
                >
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector30} />
                </div>
                <div
                  className="absolute inset-[9.63%_71.06%_84.67%_24.56%] contents"
                  data-name="Group"
                  data-node-id="1332:288"
                >
                  <div
                    className="absolute inset-[9.63%_71.06%_84.67%_24.56%]"
                    data-name="Vector"
                    data-node-id="1332:289"
                  >
                    <img alt="" className="block size-full max-w-none" src={s2_imgVector31} />
                  </div>
                  <div
                    className="absolute inset-[12.17%_71.15%_85.99%_26.85%]"
                    data-name="Vector"
                    data-node-id="1332:290"
                  >
                    <img alt="" className="block size-full max-w-none" src={s2_imgVector32} />
                  </div>
                </div>
              </div>
              <div className="absolute inset-[18.37%_16.19%_46.73%_19.62%] flex items-center justify-center">
                <div className="h-[44.985px] w-[92.518px] flex-none rotate-[4.33deg]">
                  <div className="relative size-full" data-name="Vector" data-node-id="1332:291">
                    <div className="absolute inset-[-1.22%_-0.59%]">
                      <img alt="" className="block size-full max-w-none" src={s2_imgVector33} />
                    </div>
                  </div>
                </div>
              </div>
              <div className="absolute inset-[57.49%_19.14%_17.02%_17.37%] flex items-center justify-center">
                <div className="h-[30.981px] w-[92.518px] flex-none rotate-[4.33deg]">
                  <div className="relative size-full" data-name="Vector" data-node-id="1332:292">
                    <div className="absolute inset-[-1.78%_-0.59%]">
                      <img alt="" className="block size-full max-w-none" src={s2_imgVector34} />
                    </div>
                  </div>
                </div>
              </div>
              <div
                className="absolute inset-[53.41%_18.79%_41.88%_19.3%] contents"
                data-name="Group"
                data-node-id="1332:293"
              >
                <div
                  className="absolute inset-[53.41%_79.96%_46.53%_19.3%]"
                  data-name="Vector"
                  data-node-id="1332:294"
                >
                  <div className="absolute inset-[-656.95%_-3.77%_-656.9%_-3.73%]">
                    <img alt="" className="block size-full max-w-none" src={s2_imgVector35} />
                  </div>
                </div>
                <div
                  className="absolute inset-[53.58%_20.27%_42%_21.51%]"
                  data-name="Vector"
                  data-node-id="1332:295"
                >
                  <div className="absolute inset-[-8.34%_-0.05%]">
                    <img alt="" className="block size-full max-w-none" src={s2_imgVector36} />
                  </div>
                </div>
                <div
                  className="absolute inset-[58.06%_18.79%_41.88%_80.47%]"
                  data-name="Vector"
                  data-node-id="1332:296"
                >
                  <div className="absolute inset-[-656.77%_-2.62%_-657.84%_-3.86%]">
                    <img alt="" className="block size-full max-w-none" src={s2_imgVector37} />
                  </div>
                </div>
              </div>
              <div
                className="absolute inset-[80.42%_47.21%_10.44%_17.21%] contents"
                data-name="Group"
                data-node-id="1332:298"
              >
                <div
                  className="absolute inset-[80.42%_82.02%_12.59%_17.21%]"
                  data-name="Vector"
                  data-node-id="1332:299"
                >
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector38} />
                </div>
                <div
                  className="absolute inset-[80.52%_80.36%_12.49%_18.87%]"
                  data-name="Vector"
                  data-node-id="1332:300"
                >
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector39} />
                </div>
                <div
                  className="absolute inset-[80.63%_78.71%_12.39%_20.52%]"
                  data-name="Vector"
                  data-node-id="1332:301"
                >
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector40} />
                </div>
                <div
                  className="absolute inset-[80.74%_77.06%_12.29%_22.18%]"
                  data-name="Vector"
                  data-node-id="1332:302"
                >
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector41} />
                </div>
                <div
                  className="absolute inset-[80.85%_75.4%_12.18%_23.84%]"
                  data-name="Vector"
                  data-node-id="1332:303"
                >
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector42} />
                </div>
                <div
                  className="absolute inset-[80.95%_73.74%_12.08%_25.5%]"
                  data-name="Vector"
                  data-node-id="1332:304"
                >
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector43} />
                </div>
                <div
                  className="absolute inset-[81.06%_72.09%_11.98%_27.15%]"
                  data-name="Vector"
                  data-node-id="1332:305"
                >
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector44} />
                </div>
                <div
                  className="absolute inset-[81.17%_70.43%_11.87%_28.81%]"
                  data-name="Vector"
                  data-node-id="1332:306"
                >
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector45} />
                </div>
                <div
                  className="absolute inset-[81.28%_68.77%_11.77%_30.47%]"
                  data-name="Vector"
                  data-node-id="1332:307"
                >
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector46} />
                </div>
                <div
                  className="absolute inset-[81.39%_67.12%_11.67%_32.12%]"
                  data-name="Vector"
                  data-node-id="1332:308"
                >
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector47} />
                </div>
                <div
                  className="absolute inset-[81.5%_65.45%_11.57%_33.79%]"
                  data-name="Vector"
                  data-node-id="1332:309"
                >
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector48} />
                </div>
                <div
                  className="absolute inset-[81.6%_63.79%_11.47%_35.45%]"
                  data-name="Vector"
                  data-node-id="1332:310"
                >
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector49} />
                </div>
                <div
                  className="absolute inset-[81.71%_62.14%_11.36%_37.1%]"
                  data-name="Vector"
                  data-node-id="1332:311"
                >
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector50} />
                </div>
                <div
                  className="absolute inset-[81.82%_60.48%_11.26%_38.76%]"
                  data-name="Vector"
                  data-node-id="1332:312"
                >
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector51} />
                </div>
                <div
                  className="absolute inset-[81.92%_58.82%_11.16%_40.42%]"
                  data-name="Vector"
                  data-node-id="1332:313"
                >
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector52} />
                </div>
                <div
                  className="absolute inset-[82.03%_57.17%_11.05%_42.08%]"
                  data-name="Vector"
                  data-node-id="1332:314"
                >
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector53} />
                </div>
                <div
                  className="absolute inset-[82.14%_55.51%_10.95%_43.73%]"
                  data-name="Vector"
                  data-node-id="1332:315"
                >
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector54} />
                </div>
                <div
                  className="absolute inset-[82.25%_53.85%_10.84%_45.38%]"
                  data-name="Vector"
                  data-node-id="1332:316"
                >
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector55} />
                </div>
                <div
                  className="absolute inset-[82.35%_52.19%_10.74%_47.03%]"
                  data-name="Vector"
                  data-node-id="1332:317"
                >
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector56} />
                </div>
                <div
                  className="absolute inset-[82.47%_50.53%_10.64%_48.69%]"
                  data-name="Vector"
                  data-node-id="1332:318"
                >
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector57} />
                </div>
                <div
                  className="absolute inset-[82.57%_48.87%_10.54%_50.34%]"
                  data-name="Vector"
                  data-node-id="1332:319"
                >
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector58} />
                </div>
                <div
                  className="absolute inset-[82.68%_47.21%_10.44%_52%]"
                  data-name="Vector"
                  data-node-id="1332:320"
                >
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector59} />
                </div>
              </div>
              <div
                className="absolute inset-[63.75%_37.22%_32.75%_22.46%]"
                data-name="Vector"
                data-node-id="1332:321"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector60} />
              </div>
              <div
                className="absolute inset-[68.08%_55.4%_30.27%_23.25%]"
                data-name="Vector"
                data-node-id="1332:322"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector61} />
              </div>
              <div
                className="absolute inset-[69.05%_38.02%_29.63%_49.86%]"
                data-name="Vector"
                data-node-id="1332:323"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector62} />
              </div>
              <div
                className="absolute inset-[71.94%_47.2%_25.66%_22.1%]"
                data-name="Vector"
                data-node-id="1332:324"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector63} />
              </div>
              <div
                className="absolute inset-[24.04%_36.34%_73.2%_27.13%]"
                data-name="Vector"
                data-node-id="1332:325"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector64} />
              </div>
              <div
                className="absolute inset-[29.71%_42.33%_68.43%_27.52%]"
                data-name="Vector"
                data-node-id="1332:326"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector65} />
              </div>
              <div
                className="absolute inset-[44.87%_51.09%_53.71%_37.27%]"
                data-name="Vector"
                data-node-id="1332:327"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector66} />
              </div>
              <div
                className="absolute inset-[46.01%_35.68%_52.67%_55.1%]"
                data-name="Vector"
                data-node-id="1332:328"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector67} />
              </div>
              <div
                className="absolute inset-[47.82%_23.28%_51.34%_70.6%]"
                data-name="Vector"
                data-node-id="1332:329"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector68} />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  if (type === 'payment') {
    return (
      <div
        className="relative h-[135.902px] w-[149px]"
        data-name="Type=payment"
        data-node-id="1332:508"
      >
        <div
          className="absolute top-[0.45%] right-0 bottom-[0.5%] left-[0.32%] contents"
          data-name="Layer_1"
          data-node-id="1332:332"
        >
          {showBg && (
            <div
              className="absolute inset-[3.24%_8.32%_0.5%_3.62%] contents"
              data-name="Bubble"
              data-node-id="1332:334"
            >
              <div
                className="absolute inset-[3.24%_8.32%_0.5%_3.62%]"
                data-name="Vector"
                data-node-id="1332:335"
              >
                <div
                  className="absolute inset-0"
                  style={{ '--fill-0': 'rgba(251, 244, 255, 1)' } as React.CSSProperties}
                >
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector69} />
                </div>
              </div>
              <div
                className="absolute inset-[3.24%_8.32%_0.5%_3.62%]"
                data-name="Vector"
                data-node-id="1332:336"
              >
                <div className="absolute inset-[-0.57%]">
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector70} />
                </div>
              </div>
            </div>
          )}
          <div
            className="absolute top-[0.45%] right-0 bottom-[4.53%] left-[0.32%] contents"
            data-name="Group"
            data-node-id="1332:337"
          >
            <div
              className="absolute inset-[0.45%_26.18%_57.04%_38.12%] contents"
              data-name="Group"
              data-node-id="1332:338"
            >
              <div
                className="absolute inset-[0.45%_26.18%_57.04%_38.12%]"
                data-name="Vector"
                data-node-id="1332:339"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector71} />
              </div>
              <div
                className="absolute inset-[0.45%_26.18%_57.04%_38.12%]"
                data-name="Vector"
                data-node-id="1332:340"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector71} />
              </div>
              <div
                className="absolute inset-[0.45%_26.18%_57.04%_38.12%]"
                data-name="Vector"
                data-node-id="1332:341"
              >
                <div className="absolute inset-[-1.82%_-2%]">
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector72} />
                </div>
              </div>
            </div>
            <div
              className="absolute inset-[14.11%_56.82%_21.74%_0.32%] contents"
              data-name="Group"
              data-node-id="1332:342"
            >
              <div
                className="absolute inset-[22.37%_61.58%_27.74%_5.09%]"
                data-name="Vector"
                data-node-id="1332:343"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector73} />
              </div>
              <div
                className="absolute inset-[51.31%_64.41%_33.06%_8.25%]"
                data-name="Vector"
                data-node-id="1332:344"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector74} />
              </div>
              <div
                className="absolute inset-[22.37%_61.58%_27.74%_5.09%]"
                data-name="Vector"
                data-node-id="1332:345"
              >
                <div className="absolute inset-[-1.23%_-1.68%]">
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector75} />
                </div>
              </div>
              <div
                className="absolute inset-[31.29%_64.41%_54.77%_8.25%]"
                data-name="Vector"
                data-node-id="1332:346"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector76} />
              </div>
              <div
                className="absolute inset-[68.98%_56.82%_21.74%_0.32%]"
                data-name="Vector"
                data-node-id="1332:347"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector77} />
              </div>
              <div
                className="absolute inset-[14.11%_56.82%_76.61%_0.32%]"
                data-name="Vector"
                data-node-id="1332:348"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector78} />
              </div>
              <div
                className="absolute inset-[68.98%_56.82%_21.74%_0.32%]"
                data-name="Vector"
                data-node-id="1332:349"
              >
                <div className="absolute inset-[-6.6%_-1.3%]">
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector79} />
                </div>
              </div>
              <div
                className="absolute inset-[14.11%_56.82%_76.61%_0.32%]"
                data-name="Vector"
                data-node-id="1332:350"
              >
                <div className="absolute inset-[-6.6%_-1.3%]">
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector80} />
                </div>
              </div>
            </div>
            <div
              className="absolute top-[43.14%] right-0 bottom-[4.53%] left-[28.5%] contents"
              data-name="Group"
              data-node-id="1332:351"
            >
              <div
                className="absolute inset-[43.14%_6.27%_11.01%_28.5%]"
                data-name="Vector"
                data-node-id="1332:352"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector81} />
              </div>
              <div
                className="absolute inset-[81.2%_55.36%_14.86%_34.71%]"
                data-name="Vector"
                data-node-id="1332:353"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector82} />
              </div>
              <div
                className="absolute inset-[81.2%_43.49%_14.86%_46.59%]"
                data-name="Vector"
                data-node-id="1332:354"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector82} />
              </div>
              <div
                className="absolute inset-[81.2%_31.26%_14.86%_58.81%]"
                data-name="Vector"
                data-node-id="1332:355"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector83} />
              </div>
              <div
                className="absolute inset-[72.99%_7.98%_8.68%_83.68%]"
                data-name="Vector"
                data-node-id="1332:356"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector84} />
              </div>
              <div
                className="absolute inset-[43.14%_6.27%_11.01%_28.5%]"
                data-name="Vector"
                data-node-id="1332:357"
              >
                <div className="absolute inset-[-1.34%_-0.86%]">
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector85} />
                </div>
              </div>
              <div
                className="absolute top-[68.83%] right-0 bottom-[4.53%] left-[75.7%]"
                data-name="Vector"
                data-node-id="1332:358"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector86} />
              </div>
              <div
                className="absolute inset-[56.33%_6.27%_36.27%_28.5%]"
                data-name="Vector"
                data-node-id="1332:359"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector87} />
              </div>
              <div
                className="absolute inset-[81.2%_55.36%_14.86%_34.71%]"
                data-name="Vector"
                data-node-id="1332:360"
              >
                <div className="absolute inset-[-15.55%_-5.63%]">
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector88} />
                </div>
              </div>
              <div
                className="absolute inset-[81.2%_43.49%_14.86%_46.59%]"
                data-name="Vector"
                data-node-id="1332:361"
              >
                <div className="absolute inset-[-15.55%_-5.63%]">
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector88} />
                </div>
              </div>
              <div
                className="absolute inset-[81.2%_31.26%_14.86%_58.81%]"
                data-name="Vector"
                data-node-id="1332:362"
              >
                <div className="absolute inset-[-15.55%_-5.63%]">
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector89} />
                </div>
              </div>
              <div
                className="absolute inset-[74.14%_8.02%_9.63%_83.6%]"
                data-name="Vector"
                data-node-id="1332:363"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector90} />
              </div>
              <div
                className="absolute inset-[74.14%_8.02%_9.63%_83.6%]"
                data-name="Vector"
                data-node-id="1332:364"
              >
                <div className="absolute inset-[-3.55%_-6.27%]">
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector91} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div
      className="relative h-[144.473px] w-[149px]"
      data-name="Type=establishment"
      data-node-id="1332:509"
    >
      <div
        className="absolute top-[0.13%] right-[0.3%] bottom-0 left-[2.84%] contents"
        data-name="Layer_1"
        data-node-id="1332:240"
      >
        {showBg && (
          <div
            className="absolute top-[0.13%] right-[0.3%] bottom-0 left-[2.84%] contents"
            data-name="Bubble"
            data-node-id="1332:511"
          >
            <div
              className="absolute top-[1.07%] right-[0.73%] bottom-0 left-[3.06%]"
              data-name="Vector"
              data-node-id="1332:242"
            >
              <div
                className="absolute inset-0"
                style={{ '--fill-0': 'rgba(251, 244, 255, 1)' } as React.CSSProperties}
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector} />
              </div>
            </div>
            <div
              className="absolute inset-[0.13%_0.3%_0.24%_2.84%]"
              data-name="Vector"
              data-node-id="1332:243"
            >
              <div className="absolute inset-[-0.2%]">
                <img alt="" className="block size-full max-w-none" src={s2_imgVector1} />
              </div>
            </div>
          </div>
        )}
        <div
          className="absolute inset-[20.26%_1.85%_16.24%_5.38%] contents"
          data-name="Group"
          data-node-id="1332:244"
        >
          <div
            className="absolute inset-[20.26%_1.85%_16.24%_5.38%] contents"
            data-name="Group"
            data-node-id="1332:245"
          >
            <div
              className="absolute inset-[27.75%_5.51%_19.27%_9.57%]"
              data-name="Vector"
              data-node-id="1332:246"
            >
              <img alt="" className="block size-full max-w-none" src={s2_imgVector92} />
            </div>
            <div
              className="absolute inset-[38.25%_11.44%_19.31%_66.52%]"
              data-name="Vector"
              data-node-id="1332:247"
            >
              <img alt="" className="block size-full max-w-none" src={s2_imgVector93} />
            </div>
            <div
              className="absolute inset-[38.25%_62.49%_36.01%_15.48%]"
              data-name="Vector"
              data-node-id="1332:248"
            >
              <img alt="" className="block size-full max-w-none" src={s2_imgVector94} />
            </div>
            <div
              className="absolute inset-[38.25%_37.33%_36.01%_40.63%]"
              data-name="Vector"
              data-node-id="1332:249"
            >
              <img alt="" className="block size-full max-w-none" src={s2_imgVector95} />
            </div>
            <div
              className="absolute inset-[38.25%_11.44%_19.31%_66.52%]"
              data-name="Vector"
              data-node-id="1332:250"
            >
              <div className="absolute inset-[-1.18%_-2.2%]">
                <img alt="" className="block size-full max-w-none" src={s2_imgVector96} />
              </div>
            </div>
            <div
              className="absolute inset-[38.25%_62.49%_36.01%_15.48%]"
              data-name="Vector"
              data-node-id="1332:251"
            >
              <div className="absolute inset-[-1.94%_-2.2%]">
                <img alt="" className="block size-full max-w-none" src={s2_imgVector97} />
              </div>
            </div>
            <div
              className="absolute inset-[38.25%_37.33%_36.01%_40.63%]"
              data-name="Vector"
              data-node-id="1332:252"
            >
              <div className="absolute inset-[-1.94%_-2.2%]">
                <img alt="" className="block size-full max-w-none" src={s2_imgVector98} />
              </div>
            </div>
            <div
              className="absolute inset-[27.8%_5.5%_58.97%_9.57%] contents"
              data-name="Group"
              data-node-id="1332:253"
            >
              <div
                className="absolute inset-[27.8%_76.25%_58.98%_9.57%]"
                data-name="Vector"
                data-node-id="1332:254"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector99} />
              </div>
              <div
                className="absolute inset-[27.8%_19.65%_58.98%_66.17%]"
                data-name="Vector"
                data-node-id="1332:255"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector100} />
              </div>
              <div
                className="absolute inset-[27.8%_47.95%_58.98%_37.87%]"
                data-name="Vector"
                data-node-id="1332:256"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector101} />
              </div>
              <div
                className="absolute inset-[27.8%_62.1%_58.98%_23.72%]"
                data-name="Vector"
                data-node-id="1332:257"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector102} />
              </div>
              <div
                className="absolute inset-[27.8%_33.83%_58.97%_52.02%]"
                data-name="Vector"
                data-node-id="1332:258"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector103} />
              </div>
              <div
                className="absolute inset-[27.8%_5.5%_58.97%_80.35%]"
                data-name="Vector"
                data-node-id="1332:259"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector104} />
              </div>
            </div>
            <div
              className="absolute inset-[27.8%_5.5%_58.97%_9.57%] contents"
              data-name="Group"
              data-node-id="1332:260"
            >
              <div
                className="absolute inset-[27.8%_76.25%_58.98%_9.57%]"
                data-name="Vector"
                data-node-id="1332:261"
              >
                <div className="absolute inset-[-3.78%_-3.42%]">
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector105} />
                </div>
              </div>
              <div
                className="absolute inset-[27.8%_19.65%_58.98%_66.17%]"
                data-name="Vector"
                data-node-id="1332:262"
              >
                <div className="absolute inset-[-3.78%_-3.42%]">
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector106} />
                </div>
              </div>
              <div
                className="absolute inset-[27.8%_47.95%_58.98%_37.87%]"
                data-name="Vector"
                data-node-id="1332:263"
              >
                <div className="absolute inset-[-3.78%_-3.42%]">
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector107} />
                </div>
              </div>
              <div
                className="absolute inset-[27.8%_62.1%_58.98%_23.72%]"
                data-name="Vector"
                data-node-id="1332:264"
              >
                <div className="absolute inset-[-3.78%_-3.42%]">
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector108} />
                </div>
              </div>
              <div
                className="absolute inset-[27.8%_33.83%_58.97%_52.02%]"
                data-name="Vector"
                data-node-id="1332:265"
              >
                <div className="absolute inset-[-3.78%_-3.43%]">
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector109} />
                </div>
              </div>
              <div
                className="absolute inset-[27.8%_5.5%_58.97%_80.35%]"
                data-name="Vector"
                data-node-id="1332:266"
              >
                <div className="absolute inset-[-3.78%_-3.43%]">
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector110} />
                </div>
              </div>
            </div>
            <div
              className="absolute inset-[27.75%_5.51%_19.27%_9.57%]"
              data-name="Vector"
              data-node-id="1332:267"
            >
              <div className="absolute inset-[-0.94%_-0.57%]">
                <img alt="" className="block size-full max-w-none" src={s2_imgVector111} />
              </div>
            </div>
            <div
              className="absolute inset-[20.26%_4.18%_72.25%_8%] contents"
              data-name="Group"
              data-node-id="1332:268"
            >
              <div
                className="absolute inset-[23.51%_4.18%_72.25%_8%]"
                data-name="Vector"
                data-node-id="1332:269"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector112} />
              </div>
              <div
                className="absolute inset-[20.26%_5.51%_76.49%_9.57%]"
                data-name="Vector"
                data-node-id="1332:270"
              >
                <img alt="" className="block size-full max-w-none" src={s2_imgVector113} />
              </div>
            </div>
            <div
              className="absolute inset-[80.73%_1.85%_16.24%_5.38%]"
              data-name="Vector"
              data-node-id="1332:271"
            >
              <img alt="" className="block size-full max-w-none" src={s2_imgVector114} />
            </div>
            <div
              className="absolute inset-[20.26%_4.18%_72.25%_8%] contents"
              data-name="Group"
              data-node-id="1332:272"
            >
              <div
                className="absolute inset-[23.51%_4.18%_72.25%_8%]"
                data-name="Vector"
                data-node-id="1332:273"
              >
                <div className="absolute inset-[-11.77%_-0.55%]">
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector115} />
                </div>
              </div>
              <div
                className="absolute inset-[20.26%_5.51%_76.49%_9.57%]"
                data-name="Vector"
                data-node-id="1332:274"
              >
                <div className="absolute inset-[-15.4%_-0.57%]">
                  <img alt="" className="block size-full max-w-none" src={s2_imgVector116} />
                </div>
              </div>
            </div>
            <div
              className="absolute inset-[80.73%_1.85%_16.24%_5.38%]"
              data-name="Vector"
              data-node-id="1332:275"
            >
              <div className="absolute inset-[-16.49%_-0.52%]">
                <img alt="" className="block size-full max-w-none" src={s2_imgVector117} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

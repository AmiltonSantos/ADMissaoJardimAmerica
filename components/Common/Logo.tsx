import Image from "next/image";

// Logo do site: versão escura no tema claro e versão clara no tema escuro
const Logo = () => (
  <>
    <Image
      src="/images/logo/logo-2.svg"
      alt="AD Missão Jardim América"
      width={140}
      height={30}
      className="w-full dark:hidden"
    />
    <Image
      src="/images/logo/logo.svg"
      alt="AD Missão Jardim América"
      width={140}
      height={30}
      className="hidden w-full dark:block"
    />
  </>
);

export default Logo;

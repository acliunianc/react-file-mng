import type { FileItem } from "react-file-mng";

/**
 * 测试数据集
 * - 根目录下混合文件夹与各类文件
 * - 「设计稿」下有嵌套子目录与图片，用于验证：进入文件夹、图片预览、多级导航
 * - 「归档」故意放大量条目，用于验证滚动与虚拟区域
 */
const day = (d: number) => new Date(2024, 5, d).getTime();

export const folders: FileItem[] = [
  {
    id: "root",
    name: "根目录",
    path: "/",
    type: "folder",
    size: 0,
    modifiedDate: day(1),
    children: [
      // ---------- 子文件夹 ----------
      {
        id: "design",
        name: "设计稿",
        path: "/设计稿",
        type: "folder",
        size: 0,
        modifiedDate: day(18),
        children: [
          {
            id: "design-v1",
            name: "第一版",
            path: "/设计稿/第一版",
            type: "folder",
            size: 0,
            modifiedDate: day(10),
            children: [
              {
                id: "img-a",
                name: "banner.png",
                path: "/设计稿/第一版/banner.png",
                type: "file",
                size: 512000,
                modifiedDate: day(9),
              },
            ],
          },
          {
            id: "design-v2",
            name: "第二版",
            path: "/设计稿/第二版",
            type: "folder",
            size: 0,
            modifiedDate: day(19),
            children: [],
          },
          {
            id: "img-b",
            name: "封面.jpg",
            path: "/设计稿/封面.jpg",
            type: "file",
            size: 1048576,
            modifiedDate: day(17),
          },
          {
            id: "img-c",
            name: "icon.svg",
            path: "/设计稿/icon.svg",
            type: "file",
            size: 3072,
            modifiedDate: day(16),
          },
          {
            id: "img-d",
            name: "背景.webp",
            path: "/设计稿/背景.webp",
            type: "file",
            size: 256000,
            modifiedDate: day(15),
          },
        ],
      },
      {
        id: "docs",
        name: "文档",
        path: "/文档",
        type: "folder",
        size: 0,
        modifiedDate: day(20),
        children: [
          {
            id: "doc-1",
            name: "需求说明.md",
            path: "/文档/需求说明.md",
            type: "file",
            size: 8192,
            modifiedDate: day(20),
          },
          {
            id: "doc-2",
            name: "接口文档.pdf",
            path: "/文档/接口文档.pdf",
            type: "file",
            size: 512000,
            modifiedDate: day(14),
          },
        ],
      },
      {
        id: "archive",
        name: "归档",
        path: "/归档",
        type: "folder",
        size: 0,
        modifiedDate: day(2),
        children: [],
      },
      {
        id: "empty",
        name: "空文件夹",
        path: "/空文件夹",
        type: "folder",
        size: 0,
        modifiedDate: day(3),
        children: [],
      },

      // ---------- 根层文件 ----------
      {
        id: "f-pdf",
        name: "年度报告.pdf",
        path: "/年度报告.pdf",
        type: "file",
        size: 2097152,
        modifiedDate: day(21),
      },
      {
        id: "f-xlsx",
        name: "预算表.xlsx",
        path: "/预算表.xlsx",
        type: "file",
        size: 65536,
        modifiedDate: day(13),
      },
      {
        id: "f-docx",
        name: "会议纪要.docx",
        path: "/会议纪要.docx",
        type: "file",
        size: 32768,
        modifiedDate: day(12),
      },
      {
        id: "f-mp4",
        name: "演示视频.mp4",
        path: "/演示视频.mp4",
        type: "file",
        size: 10485760,
        modifiedDate: day(11),
      },
      {
        id: "f-zip",
        name: "源码备份.zip",
        path: "/源码备份.zip",
        type: "file",
        size: 4194304,
        modifiedDate: day(8),
      },
      {
        id: "f-png",
        name: "截图.png",
        path: "/截图.png",
        type: "file",
        size: 128000,
        modifiedDate: day(7),
      },
      {
        id: "f-txt",
        name: "README.txt",
        path: "/README.txt",
        type: "file",
        size: 1024,
        modifiedDate: day(6),
      },
      {
        id: "f-noext",
        name: "LICENSE",
        path: "/LICENSE",
        type: "file",
        size: 2048,
        modifiedDate: day(5),
      },
      {
        id: "f-unknown",
        name: "data.xyz",
        path: "/data.xyz",
        type: "file",
        size: 500,
        modifiedDate: day(4),
      },
    ],
  },
];

/** 归档目录填充 40 条，验证长列表滚动 */
const archive = folders[0].children!.find((f) => f.id === "archive")!;
for (let i = 1; i <= 40; i += 1) {
  archive.children!.push({
    id: `arch-${i}`,
    name: `归档文件-${String(i).padStart(2, "0")}.log`,
    path: `/归档/归档文件-${String(i).padStart(2, "0")}.log`,
    type: "file",
    size: i * 1024,
    modifiedDate: day((i % 28) + 1),
  });
}

/** 组件库需要的「根层扁平数组」：只有一个根节点，其余为 children */
export const files: FileItem[] = folders;

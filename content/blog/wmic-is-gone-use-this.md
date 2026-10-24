---
title: wmic is gone from Windows. Use these commands instead
desc: wmic is not recognized on new Windows 11 installs. The PowerShell replacement for each common wmic command: serial number, CPU, disks, memory and more.
tool: windows
tag: WMIC GONE
date: 2027-01-01
answer: Replace wmic with Get-CimInstance in PowerShell. For example, wmic bios get serialnumber becomes (Get-CimInstance Win32_BIOS).SerialNumber.
order: 7
---
If an old guide tells you to run `wmic` and Windows says it is not recognized, you did nothing wrong. Microsoft deprecated the tool and recent Windows 11 releases no longer include it by default.

The information is still there. PowerShell reads it with `Get-CimInstance`.

## Swap list

| You want | Old | New, in PowerShell |
| Serial number | `wmic bios get serialnumber` | `(Get-CimInstance Win32_BIOS).SerialNumber` |
| Processor | `wmic cpu get name` | `(Get-CimInstance Win32_Processor).Name` |
| Memory sticks | `wmic memorychip get capacity,speed` | `Get-CimInstance Win32_PhysicalMemory \| Select-Object Capacity, Speed` |
| Free disk space | `wmic logicaldisk get size,freespace,caption` | `Get-Volume` |
| Graphics card | `wmic path win32_VideoController get name` | `(Get-CimInstance Win32_VideoController).Name` |
| Motherboard | `wmic baseboard get product,manufacturer` | `Get-CimInstance Win32_BaseBoard \| Select-Object Product, Manufacturer` |
| Installed updates | `wmic qfe list` | `Get-HotFix` |
| Startup programs | `wmic startup get caption,command` | `Get-CimInstance Win32_StartupCommand \| Select-Object Caption, Command` |
| Running programs | `wmic process get name,processid` | `Get-Process` |

## The pattern

Most `wmic` words were nicknames for classes that start with `Win32_`. If you know the class, the swap is always the same:

```powershell
Get-CimInstance Win32_OperatingSystem | Format-List *
```

`Format-List *` shows every field, which is handy when you do not know the name of the one you need.

## From Command Prompt or a batch file

```bat
powershell -NoProfile -Command "(Get-CimInstance Win32_BIOS).SerialNumber"
```

## One to avoid

`wmic product` and its replacement class `Win32_Product` are slow, and reading the list makes Windows check and sometimes repair every installed program. Use `winget list` instead.

Cards on the [Windows page](/windows-commands) that still use wmic are marked Retired, so you can find them with a filter.
